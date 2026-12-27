#!/usr/bin/env bun
/**
 * Entry tool for the Apps & Modules database.
 *
 * Lints the entries of docs/apps-and-modules/*.md and regenerates their URL
 * index in a single parse pass over the files. It never rewrites or reorders
 * entries, it only reports `file:line` for every problem it finds.
 *
 * The index exports each entry's name, URLs and category page to
 * docs/public/app-index.json. Each site build publishes it at:
 *
 *   https://awesome-android-root.xyz/app-index.json
 *
 * Entry fields (short keys keep the file small):
 *   n  entry name, without the recommended star
 *   u  primary link of the entry
 *   a  all unique links on the line (primary link first)
 *   p  category page, without the .md extension
 *   d  description, without the trailing badge run
 *   t  framework labels (Magisk/KernelSU/APatch/LSPosed); empty for root apps
 *   l  license badge (`FOSS`/`Proprietary`), or null when neither is present
 *   s  recommended (starred) entries
 *   sec  last h2/h3/h4 heading the entry belongs to
 *
 * It also regenerates the count page and JSON consumed by shields.io badges:
 * docs/count.md and docs/public/count.json.
 *
 * With --check (`bun run lint:entries`) nothing is written. In both modes the
 * exit code is nonzero on lint errors, so the site build (`bun run
 * index:build`, inside `docs:build`) fails on bad entries and CI needs no
 * separate lint step. Warnings are reported but do not fail.
 *
 * The non-check mode also writes the parsed records to the build-only cache
 * `.cache/app-entries.json` (git-ignored). The Pagefind indexer
 * (`scripts/search-index.ts`) reads that cache instead of parsing every
 * category file a second time during the VitePress build, so a build parses
 * the entries once: here.
 */
import {
  FRAMEWORK_LABELS,
  describeEntry,
  isFrameworkTag,
  isLicense,
  parseEntryLine
} from '../docs/.vitepress/shared/entries.ts'
import type {
  Entry,
  EntryIndex,
  FrameworkTag,
  ParsedFile,
  ParsedRecord
} from '../docs/.vitepress/shared/entries.ts'
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const DIR = join(ROOT, 'docs', 'apps-and-modules')
const OUT_FILE = join(ROOT, 'docs', 'public', 'app-index.json')
const COUNT_PAGE = join(ROOT, 'docs', 'count.md')
const COUNT_JSON = join(ROOT, 'docs', 'public', 'count.json')

/** Build-only cache of the parsed records, consumed by the search indexer. */
export const ENTRIES_CACHE_FILE = join(ROOT, '.cache', 'app-entries.json')

const FENCE_RE = /^\s*(?:```|~~~)/u
const HEADING_RE = /^(#{2,4})\s+(.+?)\s*$/u
const SHORT_DESCRIPTION = 25
const FRAMEWORK_COUNTERS: Readonly<Record<FrameworkTag, keyof Counts>> = {
  '[M]': 'magisk',
  '[K]': 'kernelsu',
  '[A]': 'apatch',
  '[LSP]': 'lsposed'
}

// ---- Parsing ----------------------------------------------------------------

/** Parse one category page into records and the lint/search headings it needs. */
function parseFile(fileName: string, dir: string = DIR): ParsedRecord[] {
  const file = relative(ROOT, join(dir, fileName)).replaceAll('\\', '/')
  const records: ParsedRecord[] = []
  let section: string | null = null
  let indexSection = ''
  let inFence = false

  readFileSync(join(dir, fileName), 'utf8').split('\n').forEach((line, index) => {
    // Example entries inside code fences are documentation, not entries.
    if (FENCE_RE.test(line)) { inFence = !inFence; return }
    if (inFence) return

    const heading = HEADING_RE.exec(line)
    if (heading) {
      indexSection = (heading[2] ?? '').trim()
      if ((heading[1]?.length ?? 0) <= 3) section = indexSection
      return
    }
    if (!line.startsWith('- **')) return

    const parsed = parseEntryLine(line)
    records.push(parsed
      ? { kind: 'entry', file, line: index + 1, ...describeEntry(parsed), section, indexSection }
      : { kind: 'malformed', file, line: index + 1 })
  })
  return records
}

export function parseEntries(entriesDir: string = DIR): ParsedFile[] {
  return readdirSync(entriesDir)
    .filter((fileName) => fileName.endsWith('.md'))
    .toSorted()
    .map((fileName) => ({
      fileName,
      page: fileName.replace(/\.md$/, ''),
      records: parseFile(fileName, entriesDir)
    }))
}

// ---- Parsed-records cache -----------------------------------------------------
// `index:build` parses the category files once and caches the records here;
// the Pagefind indexer loads them from the cache (falling back to a fresh
// parse when there is no cache or a category file is newer than the cache,
// e.g. a bare `vitepress build` without `index:build`).

/** Write the parsed records to the build-only cache. */
export function writeEntriesCache(files: readonly ParsedFile[], cacheFile: string = ENTRIES_CACHE_FILE): void {
  mkdirSync(dirname(cacheFile), { recursive: true })
  writeFileSync(cacheFile, `${JSON.stringify(files)}\n`)
}

/** The cached parsed records, or null when missing or not a `ParsedFile[]`. */
export function readEntriesCache(cacheFile: string = ENTRIES_CACHE_FILE): ParsedFile[] | null {
  try {
    const parsed: unknown = JSON.parse(readFileSync(cacheFile, 'utf8'))
    if (!Array.isArray(parsed)) return null
    return parsed.every((file) => typeof file === 'object' && file !== null
      && typeof (file as ParsedFile).fileName === 'string'
      && typeof (file as ParsedFile).page === 'string'
      && Array.isArray((file as ParsedFile).records))
      ? parsed as ParsedFile[]
      : null
  } catch { return null }
}

/**
 * Parsed records for build stages after `index:build`: the cache when it is
 * present and at least as new as every category file, otherwise a fresh parse.
 */
export function loadParsedEntries(cacheFile: string = ENTRIES_CACHE_FILE, entriesDir: string = DIR): ParsedFile[] {
  const cached = readEntriesCache(cacheFile)
  if (cached) {
    try {
      const cacheMtime = statSync(cacheFile).mtimeMs
      const newestSource = readdirSync(entriesDir)
        .filter((fileName) => fileName.endsWith('.md'))
        .reduce((newest, fileName) => Math.max(newest, statSync(join(entriesDir, fileName)).mtimeMs), 0)
      if (newestSource <= cacheMtime) return cached
    } catch { /* fall through to a fresh parse */ }
  }
  return parseEntries(entriesDir)
}

// ---- Lint -------------------------------------------------------------------

type Severity = 'error' | 'warning'
type Issue = { severity: Severity; location: string; message: string }

const issue = (severity: Severity, file: string, line: number, message: string): Issue =>
  ({ severity, location: `${file}:${line}`, message })

/** Problems with one entry, independent of the other entries on its page. */
function entryIssues(entry: Entry): Issue[] {
  const { file, line } = entry
  const issues: Issue[] = []
  if (!entry.name) issues.push(issue('error', file, line, 'entry has an empty name'))
  if (!entry.rest.trim()) issues.push(issue('error', file, line, 'entry has no description'))

  const licenses = entry.badges.filter((badge) => badge.kind === 'tag' && isLicense(badge.value))
  if (licenses.length === 0) issues.push(issue('error', file, line, 'missing the `FOSS` or `Proprietary` badge'))
  else if (licenses.length > 1) issues.push(issue('error', file, line, 'has both `FOSS` and `Proprietary` badges'))

  for (const badge of entry.badges) {
    if (badge.kind === 'tag' && !isFrameworkTag(badge.value) && !isLicense(badge.value)) {
      issues.push(issue('error', file, line, `unknown badge \`${badge.value}\`, allowed: FOSS Proprietary [M] [K] [A] [LSP]`))
    } else if (badge.kind === 'store' && !badge.url.startsWith('http')) {
      issues.push(issue('error', file, line, `store icon "${badge.icon}" needs an http(s) link`))
    }
  }

  if (entry.description.length < SHORT_DESCRIPTION) {
    issues.push(issue('warning', file, line, `description is only ${entry.description.length} characters`))
  }
  return issues
}

/** Duplicate entries (across pages) and the ordering rules inside a section. */
function pageIssues(records: readonly ParsedRecord[]): Issue[] {
  const issues: Issue[] = []
  const bySection = new Map<string, Entry[]>()

  for (const record of records) {
    if (record.kind === 'malformed') {
      issues.push(issue('error', record.file, record.line, 'does not match the format "- **[Name](url)** - Description."'))
      continue
    }
    const key = record.section ?? ''
    const group = bySection.get(key)
    if (group) group.push(record)
    else bySection.set(key, [record])
  }

  for (const [section, group] of bySection) {
    let sawPlain = false
    group.forEach((entry, index) => {
      const previous = group[index - 1]
      if (entry.starred && sawPlain) {
        issues.push(issue('error', entry.file, entry.line, `starred entry is after unstarred entries in "${section}"`))
      }
      if (!entry.starred) sawPlain = true
      if (previous?.starred === entry.starred && entry.name.toLowerCase() < previous.name.toLowerCase()) {
        issues.push(issue('error', entry.file, entry.line,
          `not alphabetical in "${section}": "${entry.name}" should come before "${previous.name}"`))
      }
    })
  }
  return issues
}

function lint(files: readonly ParsedFile[]): Issue[] {
  const issues: Issue[] = []
  const urls = new Map<string, string>()
  for (const { fileName, records } of files) {
    if (fileName === 'index.md') continue
    for (const record of records) {
      if (record.kind === 'malformed') continue
      const normalized = record.url.replace(/\/+$/, '').toLowerCase()
      const previous = urls.get(normalized)
      if (previous) {
        issues.push(issue('error', record.file, record.line, `duplicate URL "${record.url}", already used at ${previous}`))
      } else urls.set(normalized, `${record.file}:${record.line}`)
    }
    issues.push(...records.flatMap((record) => record.kind === 'entry' ? entryIssues(record) : []))
    issues.push(...pageIssues(records))
  }
  return issues
}

// ---- Index and counts --------------------------------------------------------

interface Counts {
  total: number
  rootApps: number
  magisk: number
  kernelsu: number
  apatch: number
  lsposed: number
}

interface Collection {
  index: EntryIndex
  pages: Record<string, number>
  counts: Counts
}

/** One published app-index record: the original short fields plus description, frameworks, license, star and section. */
export function entryIndexRecord(record: Entry, page: string): EntryIndex['entries'][number] {
  return {
    n: record.name,
    u: record.url,
    a: [...new Set(record.links)],
    p: page,
    d: record.description,
    t: record.tags.filter(isFrameworkTag).map((tag) => FRAMEWORK_LABELS[tag]),
    l: record.tags.find(isLicense) ?? null,
    s: record.starred,
    sec: record.indexSection
  }
}

/** The app index and the summary counts, collected in one pass over all entries. */
function collect(files: readonly ParsedFile[]): Collection {
  const entries: EntryIndex['entries'] = []
  const pages: Record<string, number> = {}
  const counts: Counts = { total: 0, rootApps: 0, magisk: 0, kernelsu: 0, apatch: 0, lsposed: 0 }
  for (const { page, records } of files) {
    for (const record of records) {
      if (record.kind === 'malformed') continue
      entries.push(entryIndexRecord(record, page))
      pages[page] = (pages[page] ?? 0) + 1
      if (page === 'index') continue
      const frameworks = record.tags.filter(isFrameworkTag)
      counts.total++
      if (frameworks.length === 0) counts.rootApps++
      for (const tag of frameworks) counts[FRAMEWORK_COUNTERS[tag]]++
    }
  }
  return { index: { entries }, pages, counts }
}

function countPage(pages: Record<string, number>, counts: Counts): string {
  const category = (page: string) =>
    page.split('-').map((word) => (word[0] ?? '').toUpperCase() + word.slice(1)).join(' ')
  return [
    '---',
    'title: Apps and Modules Count',
    'description: Current counts of Android root apps and modules in this documentation, broken down by category and root framework, updated on every build.',
    'search: false',
    'editLink: false',
    '---',
    '',
    '# Apps and Modules Count',
    '',
    'Updated automatically on each documentation build. Counts are based on entries in `docs/apps-and-modules/`.',
    '',
    '| Category | Count |',
    '| --- | ---: |',
    `| Total entries | ${counts.total} |`,
    `| Root apps | ${counts.rootApps} |`,
    `| Magisk modules | ${counts.magisk} |`,
    `| KernelSU modules | ${counts.kernelsu} |`,
    `| APatch modules | ${counts.apatch} |`,
    `| LSPosed modules | ${counts.lsposed} |`,
    '',
    '## Entries by Category',
    '',
    '| Category | Entries |',
    '| --- | ---: |',
    ...Object.entries(pages).map(([page, count]) => `| [${category(page)}](/apps-and-modules/${page}) | ${count} |`),
    '',
    'Framework counts may overlap when an entry has multiple framework tags.',
    ''
  ].join('\n')
}

const countJson = (counts: Counts): string => `${JSON.stringify({
  total: counts.total,
  root_apps: counts.rootApps,
  magisk_modules: counts.magisk,
  kernelsu_modules: counts.kernelsu,
  apatch_modules: counts.apatch,
  lsposed_modules: counts.lsposed
}, null, 2)}\n`

// ---- Main -------------------------------------------------------------------

const serializeIndex = (payload: EntryIndex): string => `${JSON.stringify(payload)}\n`

if (import.meta.main) {
  const files = parseEntries()
  const issues = lint(files)
  for (const { severity, location, message } of issues) console.log(`${severity}: ${location} ${message}`)
  const errors = issues.filter((entry) => entry.severity === 'error').length
  console.log(`\n${errors} error(s), ${issues.length - errors} warning(s).`)

  const { index, pages, counts } = collect(files)
  if (process.argv.includes('--check')) {
    // Check-only: never write generated artifacts.
  } else {
    writeEntriesCache(files)
    await Promise.all([
      Bun.write(OUT_FILE, serializeIndex(index)),
      Bun.write(COUNT_PAGE, countPage(pages, counts)),
      Bun.write(COUNT_JSON, countJson(counts))
    ])
  }
  // Errors fail both modes: `index:build` gating `docs:build` makes a separate
  // CI lint step (and its second parse) unnecessary. Warnings never fail.
  if (errors) process.exitCode = 1
}
