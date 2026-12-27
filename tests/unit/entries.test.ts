import { expect, test } from 'bun:test'
import { describeEntry, entryAnchor, parseEntryLine } from '../../docs/.vitepress/shared/entries.ts'
import { entryIndexRecord } from '../../scripts/app-entries.ts'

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

test('app-index records carry description, framework labels, license, star and section alongside the short fields', () => {
  const parsed = parseEntryLine('- **[⭐ AdAway](https://github.com/AdAway/AdAway)** - Blocks ads. `FOSS` `[M]` | [🌱](https://f-droid.org/packages/org.adaway)')!
  const record = { kind: 'entry' as const, file: 'docs/apps-and-modules/ad-blocking.md', line: 1, ...describeEntry(parsed), section: 'Ad Blocking', indexSection: 'Hosts-based blockers' }
  expect(entryIndexRecord(record, 'ad-blocking')).toEqual({
    n: 'AdAway',
    u: 'https://github.com/AdAway/AdAway',
    a: ['https://github.com/AdAway/AdAway', 'https://f-droid.org/packages/org.adaway'],
    p: 'ad-blocking',
    d: 'Blocks ads.',
    t: ['Magisk'],
    l: 'FOSS',
    s: true,
    sec: 'Hosts-based blockers'
  })

  const plain = parseEntryLine('- **[Example](https://example.com)** - Does a thing.')!
  const plainRecord = { kind: 'entry' as const, file: 'f', line: 1, ...describeEntry(plain), section: null, indexSection: '' }
  expect(entryIndexRecord(plainRecord, 'system')).toMatchObject({ t: [], l: null, s: false })
})

test('entry anchors are public URLs and must not change when a star is added or removed', () => {
  const plain = parseEntryLine('- **[AdAway](https://github.com/AdAway/AdAway)** - Ads.')!
  const starred = parseEntryLine('- **[⭐ AdAway](https://github.com/AdAway/AdAway)** - Ads.')!
  expect(entryAnchor(starred.rawName, starred.url)).toBe(entryAnchor(plain.rawName, plain.url))
})
