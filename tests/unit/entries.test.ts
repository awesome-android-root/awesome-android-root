import { expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describeEntry, entryAnchor, parseEntryLine } from '../../docs/.vitepress/shared/entries.ts'
import { loadParsedEntries, readEntriesCache, writeEntriesCache } from '../../scripts/app-entries.ts'

test('one parser splits entry lines for the linter, app index and search anchors', () => {
  expect(parseEntryLine('- **[⭐ AdAway](https://github.com/AdAway/AdAway)** - Blocks ads. `FOSS` | [🌱](https://f-droid.org/packages/org.adaway)')).toEqual({
    rawName: '⭐ AdAway',
    url: 'https://github.com/AdAway/AdAway',
    rest: 'Blocks ads. `FOSS` | [🌱](https://f-droid.org/packages/org.adaway)'
  })
  for (const line of [
    '- [Plain link](https://example.com) - Not bold.',
    '- **[Unclosed](https://example.com) - Missing bold close.',
    '- **[Space in URL](https://example.com/a b)** - Bad URL.'
  ]) expect(parseEntryLine(line)).toBeNull()
})

test('metadata tags come only from trailing badges, not inline code in descriptions', () => {
  const entry = parseEntryLine('- **[Example](https://example.com)** - Mentions `[M]` in the description. `FOSS`')!
  expect(describeEntry(entry)).toMatchObject({
    tags: ['FOSS'],
    description: 'Mentions `[M]` in the description.'
  })
})

test('parsed-records cache round-trips and is only used while fresher than the sources', () => {
  const root = mkdtempSync(join(tmpdir(), 'aar-entries-cache-'))
  try {
    const cacheFile = join(root, '.cache', 'app-entries.json')
    const srcDir = join(root, 'apps-and-modules')
    mkdirSync(srcDir, { recursive: true })

    expect(readEntriesCache(cacheFile)).toBeNull()
    writeEntriesCache([{ fileName: 'cached.md', page: 'cached', records: [] }], cacheFile)
    expect(readEntriesCache(cacheFile)).toEqual([{ fileName: 'cached.md', page: 'cached', records: [] }])
    // No category files yet: the cache is used as-is.
    expect(loadParsedEntries(cacheFile, srcDir).map((file) => file.page)).toEqual(['cached'])

    // A newer source file invalidates the cache; loadParsedEntries re-parses.
    const sourceFile = join(srcDir, 'fresh.md')
    writeFileSync(sourceFile, '# Fresh\n')
    const cacheTime = new Date(Date.now() - 60_000)
    utimesSync(cacheFile, cacheTime, cacheTime)
    expect(loadParsedEntries(cacheFile, srcDir).map((file) => file.page)).toEqual(['fresh'])

    writeFileSync(cacheFile, 'not json')
    expect(readEntriesCache(cacheFile)).toBeNull()
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test('entry anchors are public URLs and must not change when a star is added or removed', () => {
  const plain = parseEntryLine('- **[AdAway](https://github.com/AdAway/AdAway)** - Ads.')!
  const starred = parseEntryLine('- **[⭐ AdAway](https://github.com/AdAway/AdAway)** - Ads.')!
  expect(entryAnchor(starred.rawName, starred.url)).toBe(entryAnchor(plain.rawName, plain.url))
})
