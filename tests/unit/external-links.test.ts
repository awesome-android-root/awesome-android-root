import { expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  checkExternalLink,
  checkExternalLinks,
  collectEntryUrls,
  extractUrlsFromDiff,
  outcomeForStatus,
  parseArgs,
  retryDelayMs
} from '../../scripts/check-external-links.ts'
import type { EntryUrl, FetchFn } from '../../scripts/check-external-links.ts'
import { mapWithConcurrency } from '../../scripts/concurrency.ts'
import { describeEntry, parseEntryLine } from '../../docs/.vitepress/shared/entries.ts'
import type { ParsedFile, ParsedRecord } from '../../docs/.vitepress/shared/entries.ts'

function entryRecord(lineText: string, file: string, line: number): ParsedRecord {
  const parsed = parseEntryLine(lineText)!
  return { kind: 'entry', file, line, ...describeEntry(parsed), section: 'Tools', indexSection: 'Tools' }
}

const FILES: ParsedFile[] = [{
  fileName: 'tools.md',
  page: 'tools',
  records: [
    entryRecord('- **[AdAway](https://github.com/AdAway/AdAway)** - Blocks ads. `FOSS` | [🌱](https://f-droid.org/packages/org.adaway)', 'docs/apps-and-modules/tools.md', 3),
    entryRecord('- **[Dup](https://github.com/AdAway/AdAway)** - Same primary link. `FOSS`', 'docs/apps-and-modules/tools.md', 4),
    { kind: 'malformed', file: 'docs/apps-and-modules/tools.md', line: 5 }
  ]
}]

test('collectEntryUrls deduplicates entry and store links with their locations', () => {
  expect(collectEntryUrls(FILES)).toEqual([
    { url: 'https://f-droid.org/packages/org.adaway', locations: ['docs/apps-and-modules/tools.md:3'] },
    {
      url: 'https://github.com/AdAway/AdAway',
      locations: ['docs/apps-and-modules/tools.md:3', 'docs/apps-and-modules/tools.md:4']
    }
  ])
})

test('extractUrlsFromDiff only takes URLs from added lines', () => {
  const diff = [
    '--- a/docs/apps-and-modules/tools.md',
    '+++ b/docs/apps-and-modules/tools.md',
    '@@ -1 +1 @@',
    '- **[Old](https://example.org/removed)** - gone.',
    ' **[Context](https://example.org/context)** - unchanged.',
    '+- **[New](https://example.org/added)** - new. https://example.org/bare.',
    '+- **[Again](https://example.org/added)** - duplicate.'
  ].join('\n')
  expect(extractUrlsFromDiff(diff)).toEqual(['https://example.org/added', 'https://example.org/bare'])
})

test('status classification and retry delays', () => {
  expect(outcomeForStatus(200)).toBe('ok')
  expect(outcomeForStatus(301)).toBe('ok')
  expect(outcomeForStatus(404)).toBe('broken')
  expect(outcomeForStatus(410)).toBe('broken')
  expect(outcomeForStatus(403)).toBe('blocked')
  expect(outcomeForStatus(429)).toBe('blocked')
  expect(retryDelayMs('2', 0, 0)).toBe(2000)
  expect(retryDelayMs('3600', 0, 0)).toBe(5000)
  expect(retryDelayMs(null, 1, 0)).toBe(500)
})

function fakeFetch(handler: (method: string, url: string) => number): { fetchFn: FetchFn; methods: string[] } {
  const methods: string[] = []
  const fetchFn: FetchFn = async (_url, init) => {
    methods.push(init.method)
    return {
      status: handler(init.method, _url),
      headers: { get: () => null },
      body: null
    }
  }
  return { fetchFn, methods }
}

const noSleep = async () => {}

test('HEAD success needs no GET; a refused HEAD falls back to GET', async () => {
  const ok = fakeFetch(() => 200)
  await expect(checkExternalLink('https://example.org/a', { fetchFn: ok.fetchFn, sleep: noSleep }))
    .resolves.toMatchObject({ outcome: 'ok', status: 200, attempts: 1 })
  expect(ok.methods).toEqual(['HEAD'])

  const headRefused = fakeFetch((method) => method === 'HEAD' ? 405 : 200)
  await expect(checkExternalLink('https://example.org/a', { fetchFn: headRefused.fetchFn, sleep: noSleep }))
    .resolves.toMatchObject({ outcome: 'ok', status: 200, attempts: 2 })
  expect(headRefused.methods).toEqual(['HEAD', 'GET'])
})

test('429 responses are retried before giving up as blocked', async () => {
  let headCalls = 0
  const flaky = fakeFetch((method) => method === 'HEAD' && ++headCalls < 3 ? 429 : 200)
  const result = await checkExternalLink('https://example.org/a', { fetchFn: flaky.fetchFn, sleep: noSleep, retries: 2 })
  expect(result).toMatchObject({ outcome: 'ok', attempts: 3 })
  expect(flaky.methods).toEqual(['HEAD', 'HEAD', 'HEAD'])
})

test('404 on both methods is broken; 403 on both is only blocked', async () => {
  const missing = fakeFetch(() => 404)
  await expect(checkExternalLink('https://example.org/a', { fetchFn: missing.fetchFn, sleep: noSleep }))
    .resolves.toMatchObject({ outcome: 'broken', status: 404 })

  const refused = fakeFetch(() => 403)
  await expect(checkExternalLink('https://example.org/a', { fetchFn: refused.fetchFn, sleep: noSleep }))
    .resolves.toMatchObject({ outcome: 'blocked', status: 403 })
})

test('network failures on every attempt are errors, not broken links', async () => {
  const failing: FetchFn = async () => { throw new Error('getaddrinfo ENOTFOUND example.org') }
  const result = await checkExternalLink('https://example.org/a', { fetchFn: failing, sleep: noSleep, retries: 1 })
  expect(result).toMatchObject({ outcome: 'error', status: null, attempts: 4 })
  expect(result.message).toContain('ENOTFOUND')
})

test('whole-set checks respect the concurrency limit and reuse a fresh cache', async () => {
  const entries: EntryUrl[] = Array.from({ length: 6 }, (_, i) => ({ url: `https://example.org/${i}`, locations: [`f:${i}`] }))
  let inFlight = 0
  let maxInFlight = 0
  let calls = 0
  const slow: FetchFn = async () => {
    calls++
    inFlight++
    maxInFlight = Math.max(maxInFlight, inFlight)
    await new Promise((resolvePromise) => { setTimeout(resolvePromise, 5) })
    inFlight--
    return { status: 200, headers: { get: () => null }, body: null }
  }

  const uncached = await checkExternalLinks(entries, { fetchFn: slow, sleep: noSleep, concurrency: 2, cacheFile: null })
  expect(uncached).toMatchObject({ total: 6, ok: 6, broken: [], blocked: [], errors: [] })
  expect(maxInFlight).toBeLessThanOrEqual(2)
  expect(calls).toBe(6)

  const root = mkdtempSync(join(tmpdir(), 'aar-ext-cache-'))
  try {
    const cacheFile = join(root, 'cache.json')
    const t0 = 1_700_000_000_000
    await checkExternalLinks(entries, { fetchFn: slow, sleep: noSleep, cacheFile, cacheTtlMs: 10_000, now: () => t0 })
    const callsAfterFirst = calls
    const cachedRun = await checkExternalLinks(entries, {
      fetchFn: slow,
      sleep: noSleep,
      cacheFile,
      cacheTtlMs: 10_000,
      now: () => t0 + 1000
    })
    expect(calls).toBe(callsAfterFirst)
    expect(cachedRun.results.every((result) => result.cached)).toBe(true)

    await checkExternalLinks(entries, {
      fetchFn: slow,
      sleep: noSleep,
      cacheFile,
      cacheTtlMs: 10_000,
      now: () => t0 + 20_000
    })
    expect(calls).toBe(callsAfterFirst + 6)
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test('CLI args parse both flag forms and reject unknowns', () => {
  const parsed = parseArgs(['--changed=abc123', '--concurrency', '3', '--report-only', '--no-cache'])
  expect(parsed).toMatchObject({ mode: 'changed', base: 'abc123', concurrency: 3, reportOnly: true, cacheFile: null })

  const previousBase = process.env.BASE_SHA
  delete process.env.BASE_SHA
  delete process.env.GITHUB_BASE_SHA
  try {
    expect(parseArgs(['--changed', 'origin/main']).base).toBe('origin/main')
    expect(parseArgs(['--changed']).base).toBe('origin/main')
    expect(parseArgs([]).mode).toBe('all')
  } finally {
    if (previousBase !== undefined) process.env.BASE_SHA = previousBase
  }
  expect(() => parseArgs(['--bogus'])).toThrow('unknown option')
  expect(() => parseArgs(['--concurrency=0'])).toThrow('at least 1')
})

test('concurrency pool preserves order, caps in-flight work and stops after a failure', async () => {
  let inFlight = 0
  let maxInFlight = 0
  const doubled = await mapWithConcurrency([1, 2, 3, 4, 5], 2, async (value) => {
    inFlight++
    maxInFlight = Math.max(maxInFlight, inFlight)
    await new Promise((resolvePromise) => { setTimeout(resolvePromise, 6 - value) })
    inFlight--
    return value * 2
  })
  expect(doubled).toEqual([2, 4, 6, 8, 10])
  expect(maxInFlight).toBeLessThanOrEqual(2)

  let started = 0
  await expect(mapWithConcurrency([1, 2, 3, 4, 5, 6], 2, async (value) => {
    started++
    if (value === 1) throw new Error('boom')
    return value
  })).rejects.toThrow('boom')
  expect(started).toBeLessThanOrEqual(2)
})
