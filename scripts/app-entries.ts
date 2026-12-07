#!/usr/bin/env bun
/**
 * Entry tool for the Apps & Modules database.
 *
 * Lints the entries of docs/apps-and-modules/*.md and regenerates their URL
 * index in a single parse pass over the files. It never rewrites or reorders
 * entries, it only reports `file:line` for every problem it finds.
 *
 * The index exports every entry to docs/public/app-index.json, with the
 * category page, its section heading and every URL found on the entry line.
 * The file is committed for other tools to fetch via raw.githubusercontent.com;
 * it is never served from the deployed site:
 *
 *   https://raw.githubusercontent.com/awesome-android-root/awesome-android-root/main/docs/public/app-index.json
 *
 * Entry fields (short keys keep the file small):
 *   n  entry name, without the recommended star
 *   u  primary link of the entry
 *   a  all links on the line (primary link first)
 *   t  badges and store icons (`FOSS`, `[LSP]`, ...)
 *   p  category page, without the .md extension
 *   s  section heading inside that page
 *
 * It also regenerates the count page and JSON consumed by shields.io badges:
 * docs/count.md and docs/public/count.json.
 *
 * With --check (`bun run lint:entries`) nothing is written: the exit code is
 * nonzero on lint errors. A committed app-index.json that differs from the
 * current entries only warns, because the build regenerates it. Without it
 * (`bun run index:build`) lint findings are reported and all three files are
 * regenerated; run it whenever an entry changes.
 */
import {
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
import { readFileSync, readdirSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const DIR = join(ROOT, 'docs', 'apps-and-modules')
const OUT_FILE = join(ROOT, 'docs', 'public', 'app-index.json')
const COUNT_PAGE = join(ROOT, 'docs', 'count.md')
const COUNT_JSON = join(ROOT, 'docs', 'public', 'count.json')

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

/** Parse one category page into records and the lint/index headings it needs. */
function parseFile(fileName: string): ParsedRecord[] {
  const file = relative(ROOT, join(DIR, fileName)).replaceAll('\\', '/')
  const records: ParsedRecord[] = []
  let section: string | null = null
  let indexSection = ''
  let inFence = false

  readFileSync(join(DIR, fileName), 'utf8').split('\n').forEach((line, index) => {
    // Example entries inside code fences are documentation, not entries.
    if (FENCE_RE.test(line)) { inFence = !inFence; return }
    if (inFence) return

    const heading = HEADING_RE.exec(line)
    if (heading) {
      indexSection = heading[2].trim()
      if (heading[1].length <= 3) section = indexSection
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

export function parseEntries(): ParsedFile[] {
  return readdirSync(DIR)
    .filter((fileName) => fileName.endsWith('.md'))
    .toSorted()
    .map((fileName) => ({
      fileName,
      page: fileName.replace(/\.md$/, ''),
      records: parseFile(fileName)
    }))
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
    bySection.set(key, [...(bySection.get(key) ?? []), record])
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

function countsFor(files: readonly ParsedFile[]): Counts {
  const counts: Counts = { total: 0, rootApps: 0, magisk: 0, kernelsu: 0, apatch: 0, lsposed: 0 }
  for (const { page, records } of files) {
    if (page === 'index') continue
    for (const record of records) {
      if (record.kind === 'malformed') continue
      const frameworks = record.tags.filter(isFrameworkTag)
      counts.total++
      if (frameworks.length === 0) counts.rootApps++
      for (const tag of frameworks) counts[FRAMEWORK_COUNTERS[tag]]++
    }
  }
  return counts
}

function buildIndex(files: readonly ParsedFile[]): EntryIndex {
  const entries: EntryIndex['entries'] = []
  const pages: Record<string, number> = {}
  for (const { page, records } of files) {
    for (const record of records) {
      if (record.kind === 'malformed') continue
      entries.push({
        n: record.name,
        u: record.url,
        a: [...new Set(record.links)],
        t: record.tags,
        p: page,
        s: record.indexSection
      })
      pages[page] = (pages[page] ?? 0) + 1
    }
  }
  return { source: 'docs/apps-and-modules/*.md', count: entries.length, pages, entries }
}

function countPage(pages: Record<string, number>, counts: Counts): string {
  const category = (page: string) =>
    page.split('-').map((word) => word[0].toUpperCase() + word.slice(1)).join(' ')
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

  const payload = buildIndex(files)
  if (process.argv.includes('--check')) {
    // Check-only: never write. A stale committed index only warns, because the
    // build regenerates it from the entries and it must not block CI.
    const committed = await Bun.file(OUT_FILE).text().catch(() => null)
    if (committed !== serializeIndex(payload)) {
      console.log(`warning: ${relative(ROOT, OUT_FILE)} is out of date; run \`bun run index:build\` to refresh it.`)
    }
    if (errors) process.exitCode = 1
  } else {
    const counts = countsFor(files)
    await Promise.all([
      Bun.write(OUT_FILE, serializeIndex(payload)),
      Bun.write(COUNT_PAGE, countPage(payload.pages, counts)),
      Bun.write(COUNT_JSON, countJson(counts))
    ])
  }
}
