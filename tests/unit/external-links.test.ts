import { expect, test } from 'bun:test'
import { checkExternalLink, checkExternalLinks, collectEntryUrls, extractUrlsFromDiff } from '../../scripts/check-external-links.ts'
import type { EntryUrl, FetchFn } from '../../scripts/check-external-links.ts'
import { describeEntry, parseEntryLine } from '../../docs/.vitepress/shared/entries.ts'
import type { ParsedFile, ParsedRecord } from '../../docs/.vitepress/shared/entries.ts'

function entryRecord(lineText: string, file: string, line: number): ParsedRecord {
  const parsed = parseEntryLine(lineText)!
  return { kind: 'entry', file, line, ...describeEntry(parsed), section: 'Tools', indexSection: 'Tools' }
}

const noSleep = async () => {}

function stubFetch(handler: (method: string, url: string) => number): { fetchFn: FetchFn; methods: string[] } {
  const methods: string[] = []
  const fetchFn: FetchFn = async (_url, init) => {
    methods.push(init.method)
    return { status: handler(init.method, _url), headers: { get: () => null }, body: null }
  }
  return { fetchFn, methods }
}

test('collects unique entry URLs with locations, and only URLs added in a diff', () => {
  const files: ParsedFile[] = [{
    fileName: 'tools.md',
    page: 'tools',
    records: [
      entryRecord('- **[AdAway](https://github.com/AdAway/AdAway)** - Blocks ads. `FOSS` | [🌱](https://f-droid.org/packages/org.adaway)', 'docs/apps-and-modules/tools.md', 3),
      entryRecord('- **[Dup](https://github.com/AdAway/AdAway)** - Same primary link. `FOSS`', 'docs/apps-and-modules/tools.md', 4),
      { kind: 'malformed', file: 'docs/apps-and-modules/tools.md', line: 5 }
    ]
  }]
  expect(collectEntryUrls(files)).toEqual([
    { url: 'https://f-droid.org/packages/org.adaway', locations: ['docs/apps-and-modules/tools.md:3'] },
    { url: 'https://github.com/AdAway/AdAway', locations: ['docs/apps-and-modules/tools.md:3', 'docs/apps-and-modules/tools.md:4'] }
  ])

  const diff = [
    '--- a/docs/apps-and-modules/tools.md',
    '+++ b/docs/apps-and-modules/tools.md',
    '- **[Old](https://example.org/removed)** - gone.',
    '+- **[New](https://example.org/added)** - new. https://example.org/bare.'
  ].join('\n')
  expect(extractUrlsFromDiff(diff)).toEqual(['https://example.org/added', 'https://example.org/bare'])
})

test('HEAD falls back to GET, 429 is retried, and 404/403/network outcomes differ', async () => {
  const refusedHead = stubFetch((method) => method === 'HEAD' ? 405 : 200)
  await expect(checkExternalLink('https://example.org/a', { fetchFn: refusedHead.fetchFn, sleep: noSleep }))
    .resolves.toMatchObject({ outcome: 'ok', status: 200 })
  expect(refusedHead.methods).toEqual(['HEAD', 'GET'])

  let headCalls = 0
  const rateLimited = stubFetch((method) => method === 'HEAD' && ++headCalls < 3 ? 429 : 200)
  await expect(checkExternalLink('https://example.org/a', { fetchFn: rateLimited.fetchFn, sleep: noSleep, retries: 2 }))
    .resolves.toMatchObject({ outcome: 'ok' })

  await expect(checkExternalLink('https://example.org/a', { fetchFn: stubFetch(() => 404).fetchFn, sleep: noSleep }))
    .resolves.toMatchObject({ outcome: 'broken', status: 404 })
  await expect(checkExternalLink('https://example.org/a', { fetchFn: stubFetch(() => 403).fetchFn, sleep: noSleep }))
    .resolves.toMatchObject({ outcome: 'blocked', status: 403 })

  const failing: FetchFn = async () => { throw new Error('getaddrinfo ENOTFOUND example.org') }
  await expect(checkExternalLink('https://example.org/a', { fetchFn: failing, sleep: noSleep, retries: 0 }))
    .resolves.toMatchObject({ outcome: 'error', status: null })
})

test('whole-set check caps concurrency and separates broken from ok', async () => {
  const entries: EntryUrl[] = [
    ...Array.from({ length: 5 }, (_, i) => ({ url: `https://example.org/${i}`, locations: [`f:${i}`] })),
    { url: 'https://example.org/broken', locations: ['f:broken'] }
  ]
  let inFlight = 0
  let maxInFlight = 0
  const tracking: FetchFn = async (url) => {
    inFlight++
    maxInFlight = Math.max(maxInFlight, inFlight)
    await Promise.resolve()
    inFlight--
    return { status: url.includes('broken') ? 404 : 200, headers: { get: () => null }, body: null }
  }

  const report = await checkExternalLinks(entries, { fetchFn: tracking, concurrency: 2, cacheFile: null })
  expect(maxInFlight).toBeLessThanOrEqual(2)
  expect(report).toMatchObject({ total: 6, ok: 5, errors: [] })
  expect(report.broken.map((result) => result.url)).toEqual(['https://example.org/broken'])
})

test('batches GitHub repository checks through GraphQL when a token is provided', async () => {
  const calls: Array<{ url: string; method: string; auth: string | undefined }> = []
  const fetchFn: FetchFn = async (url, init) => {
    calls.push({ url, method: init.method, auth: init.headers.authorization })
    if (url === 'https://api.github.com/graphql') {
      const query = (JSON.parse(init.body ?? '{}') as { query?: string }).query ?? ''
      const data: Record<string, unknown> = {}
      for (const match of query.matchAll(/r(\d+): repository\(owner: "([^"]+)", name: "([^"]+)"\)/g)) {
        data[`r${match[1]}`] = match[3] === 'missing' ? null : { nameWithOwner: `${match[2]}/${match[3]}` }
      }
      return { status: 200, headers: { get: () => null }, body: null, text: async () => JSON.stringify({ data }) }
    }
    return { status: 200, headers: { get: () => null }, body: null }
  }
  const entries: EntryUrl[] = [
    { url: 'https://github.com/acme/tool', locations: ['f:1'] },
    { url: 'https://github.com/acme/missing', locations: ['f:2'] },
    { url: 'https://github.com/acme/tool/blob/main/README.md', locations: ['f:3'] }
  ]
  const report = await checkExternalLinks(entries, { fetchFn, cacheFile: null, githubToken: 'test-token' })
  expect(report.ok).toBe(2)
  expect(report.broken.map((result) => result.url)).toEqual(['https://github.com/acme/missing'])
  expect(report.broken[0]?.status).toBe(404)
  expect(calls[0]).toEqual({ url: 'https://api.github.com/graphql', method: 'POST', auth: 'Bearer test-token' })
  expect(calls.some((call) => call.url === 'https://github.com/acme/tool')).toBe(false)
  expect(calls.some((call) => call.url === 'https://github.com/acme/tool/blob/main/README.md')).toBe(true)
})
