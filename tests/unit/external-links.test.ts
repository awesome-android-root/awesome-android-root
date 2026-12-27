import { expect, test } from 'bun:test'
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkExternalLink, checkExternalLinks, collectDocUrls, collectEntryUrls, extractUrlsFromDiff, isStalePushedAt, mergeEntryUrls, parseArgs } from '../../scripts/check-external-links.ts'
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
  expect(report.githubMetadata).toEqual({ repositories: 2, unknownRepositories: 0, complete: true })
  expect(report.githubMetadataUnknown).toEqual([])
  expect(report.broken.map((result) => result.url)).toEqual(['https://github.com/acme/missing'])
  expect(report.broken[0]?.status).toBe(404)
  expect(calls[0]).toEqual({ url: 'https://api.github.com/graphql', method: 'POST', auth: 'Bearer test-token' })
  expect(calls.some((call) => call.url === 'https://github.com/acme/tool')).toBe(false)
  expect(calls.some((call) => call.url === 'https://github.com/acme/tool/blob/main/README.md')).toBe(true)
})

test('reports renamed, archived and stale GitHub repositories separately from broken links', async () => {
  const health: Record<string, Record<string, unknown>> = {
    'old-name': { nameWithOwner: 'acme/new-name', isArchived: false, pushedAt: '2026-12-01T00:00:00Z', stargazerCount: 42, latestRelease: { tagName: 'v1.2.3', publishedAt: '2026-11-01T00:00:00Z' } },
    frozen: { nameWithOwner: 'acme/frozen', isArchived: true, pushedAt: '2026-12-20T00:00:00Z', stargazerCount: 7, latestRelease: null },
    abandoned: { nameWithOwner: 'acme/abandoned', isArchived: false, pushedAt: '2020-01-01T00:00:00Z', stargazerCount: 3, latestRelease: null }
  }
  const fetchFn: FetchFn = async (url, init) => {
    if (url === 'https://api.github.com/graphql') {
      const query = (JSON.parse(init.body ?? '{}') as { query?: string }).query ?? ''
      const data: Record<string, unknown> = {}
      for (const match of query.matchAll(/r(\d+): repository\(owner: "[^"]+", name: "([^"]+)"\)/g)) {
        data[`r${match[1]}`] = health[match[2]!] ?? null
      }
      return { status: 200, headers: { get: () => null }, body: null, text: async () => JSON.stringify({ data }) }
    }
    return { status: 200, headers: { get: () => null }, body: null }
  }
  const entries: EntryUrl[] = [
    { url: 'https://github.com/acme/old-name', locations: ['f:1'] },
    { url: 'https://github.com/acme/old-name/releases', locations: ['f:2'] },
    { url: 'https://github.com/acme/frozen', locations: ['f:3'] },
    { url: 'https://github.com/acme/abandoned', locations: ['f:4'] }
  ]
  const now = Date.parse('2026-12-27T00:00:00Z')
  const report = await checkExternalLinks(entries, { fetchFn, cacheFile: null, githubToken: 'test-token', now: () => now })
  expect(report).toMatchObject({ total: 4, ok: 4, broken: [], errors: [] })
  expect(report.renamed.map((r) => [r.url, r.canonicalUrl])).toEqual([
    ['https://github.com/acme/old-name', 'https://github.com/acme/new-name'],
    ['https://github.com/acme/old-name/releases', 'https://github.com/acme/new-name/releases']
  ])
  expect(report.renamed[0]).toMatchObject({ stars: 42, latestRelease: 'v1.2.3', locations: ['f:1'] })
  expect(report.githubMetadata).toEqual({ repositories: 3, unknownRepositories: 0, complete: true })
  expect(report.archived.map((r) => r.url)).toEqual(['https://github.com/acme/frozen'])
  expect(report.stale.map((r) => r.url)).toEqual(['https://github.com/acme/abandoned'])
  expect(isStalePushedAt('2026-12-01T00:00:00Z', now)).toBe(false)
  expect(isStalePushedAt('2025-06-01T00:00:00Z', now)).toBe(true)
  expect(isStalePushedAt('not-a-date', now)).toBe(false)
})

test('collects doc-scope URLs outside entries, skipping frontmatter and code, and merges locations', () => {
  const docs = mkdtempSync(join(tmpdir(), 'aar-docs-'))
  mkdirSync(join(docs, 'apps-and-modules'), { recursive: true })
  mkdirSync(join(docs, 'guides'), { recursive: true })
  writeFileSync(join(docs, 'apps-and-modules', 'skip.md'), '- **[X](https://example.org/entry-only)** - Entry.\n')
  writeFileSync(join(docs, 'count.md'), 'Generated [x](https://example.org/generated).\n')
  writeFileSync(join(docs, 'guides', 'page.md'), [
    '---',
    'title: Page',
    '  - - meta',
    '    - content: https://example.org/frontmatter',
    '---',
    '# Page',
    'See [the guide](https://example.org/real) and `https://example.org/inline-code`.',
    '```',
    'https://example.org/fenced',
    '```',
    'Bare https://example.org/real, again with https://example.org/other.'
  ].join('\n'))
  const collected = collectDocUrls(docs)
  expect(collected.map((e) => e.url)).toEqual(['https://example.org/other', 'https://example.org/real'])
  expect(collected.find((e) => e.url === 'https://example.org/real')?.locations).toHaveLength(2)
  expect(collected[0]?.locations[0]).toContain('page.md:')

  const merged = mergeEntryUrls(collected, [{ url: 'https://example.org/real', locations: ['docs/elsewhere.md:1'] }])
  expect(merged.find((e) => e.url === 'https://example.org/real')?.locations).toContain('docs/elsewhere.md:1')
})

test('surfaces failed GitHub metadata lookups instead of reporting silently clean results', async () => {
  const fetchFn: FetchFn = async (url) => {
    if (url === 'https://api.github.com/graphql') {
      return { status: 403, headers: { get: () => null }, body: null, text: async () => '{"message":"API rate limit exceeded"}' }
    }
    return { status: 200, headers: { get: () => null }, body: null }
  }
  const entries: EntryUrl[] = [
    { url: 'https://github.com/acme/tool', locations: ['f:1'] },
    { url: 'https://github.com/acme/tool/blob/main/README.md', locations: ['f:2'] },
    { url: 'https://github.com/acme/other', locations: ['f:3'] },
    { url: 'https://example.org/page', locations: ['f:4'] }
  ]
  const report = await checkExternalLinks(entries, { fetchFn, cacheFile: null, githubToken: 'test-token', retries: 0, sleep: noSleep })
  // The HTTP probe still passes every link, but renamed/archived/stale
  // detection never ran: the report must say so, per URL and per repository.
  expect(report).toMatchObject({ total: 4, ok: 4, broken: [], errors: [], renamed: [], archived: [], stale: [] })
  expect(report.githubMetadata).toEqual({ repositories: 2, unknownRepositories: 2, complete: false })
  expect(report.githubMetadataUnknown.map((r) => r.url)).toEqual([
    'https://github.com/acme/other',
    'https://github.com/acme/tool',
    'https://github.com/acme/tool/blob/main/README.md'
  ])
  expect(report.githubMetadataUnknown[0]).toMatchObject({ githubMetadataUnknown: true, locations: ['f:3'] })
  expect(report.githubMetadataUnknown[0]?.githubMetadataMessage).toContain('403')
})

test('flags GitHub links as metadata-unknown when no token is provided', async () => {
  const { fetchFn } = stubFetch(() => 200)
  const entries: EntryUrl[] = [
    { url: 'https://github.com/acme/tool', locations: ['f:1'] },
    { url: 'https://example.org/page', locations: ['f:2'] }
  ]
  const report = await checkExternalLinks(entries, { fetchFn, cacheFile: null, sleep: noSleep })
  expect(report.githubMetadata).toEqual({ repositories: 1, unknownRepositories: 1, complete: false })
  expect(report.githubMetadataUnknown.map((r) => r.url)).toEqual(['https://github.com/acme/tool'])
  expect(report.githubMetadataUnknown[0]?.githubMetadataMessage).toContain('no GITHUB_TOKEN')
})

test('parses --scope with all as the default', () => {
  expect(parseArgs([]).scope).toBe('all')
  expect(parseArgs(['--scope=entries']).scope).toBe('entries')
  expect(parseArgs(['--scope', 'docs']).scope).toBe('docs')
  expect(() => parseArgs(['--scope=everything'])).toThrow(/--scope must be/)
})
