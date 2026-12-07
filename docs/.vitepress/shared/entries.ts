/**
 * Contracts shared by the Markdown renderer, entry linter and search indexer.
 * A category page entry is parsed exactly once, here, into a discriminated
 * union: a well-formed entry carries everything later stages need, a malformed
 * line carries only its location.
 */

export type Store = 'fdroid' | 'izzy' | 'playstore'

export const FRAMEWORK_LABELS = {
  '[M]': 'Magisk',
  '[K]': 'KernelSU',
  '[A]': 'APatch',
  '[LSP]': 'LSPosed'
} as const

export type FrameworkTag = keyof typeof FRAMEWORK_LABELS
export type License = 'FOSS' | 'Proprietary'

/** Chip labels rendered inside a directory entry. */
export const CHIP_LABELS: Readonly<Record<string, string>> = {
  ...FRAMEWORK_LABELS,
  FOSS: 'FOSS',
  Proprietary: 'Proprietary'
}

export const isFrameworkTag = (value: string): value is FrameworkTag =>
  Object.hasOwn(FRAMEWORK_LABELS, value)

export const isLicense = (value: string): value is License =>
  value === 'FOSS' || value === 'Proprietary'

export type TagBadge = { kind: 'tag'; value: string }
export type StoreBadge = { kind: 'store'; icon: '🌱' | '▶'; url: string }
export type Badge = TagBadge | StoreBadge


export interface EntryLine {
  /** Name as written, recommended star included. */
  rawName: string
  /** Primary link of the entry. */
  url: string
  /** Description and trailing badges. */
  rest: string
}

export interface Entry extends EntryLine {
  kind: 'entry'
  file: string
  line: number
  /** Name without the recommended star. */
  name: string
  starred: boolean
  /** Every link on the line, primary link first. */
  links: string[]
  /** Every inline code span on the line. */
  tags: string[]
  badges: Badge[]
  /** Description without the trailing badge run. */
  description: string
  /** Last h2/h3 heading, used for ordering checks. */
  section: string | null
  /** Last h2/h3/h4 heading, recorded in the app index. */
  indexSection: string
}

export interface MalformedEntry {
  kind: 'malformed'
  file: string
  line: number
}

export type ParsedRecord = Entry | MalformedEntry

export interface ParsedFile {
  fileName: string
  /** Category page name, without the .md extension. */
  page: string
  records: ParsedRecord[]
}

export interface EntryIndex {
  source: string
  count: number
  pages: Record<string, number>
  entries: { n: string; u: string; a: string[]; t: string[]; p: string; s: string }[]
}

/**
 * Entry line format used by every category page, see docs/contributing.md:
 * `- **[Name](url)** - Description. `FOSS` ...`. The linter, the app index,
 * the Markdown anchor plugin and the search indexer all parse lines with this.
 */
export const ENTRY_RE = /^-\s+\*\*\[([^\]]+)\]\(([^)\s]+)\)\*\*\s*-?\s*(.*)$/u

const STAR_RE = /\u2B50\uFE0F?/u
const LINK_RE = /\]\(([^)\s]+)\)/gu
const CODE_RE = /`([^`]+)`/gu
/** One trailing badge, either a backtick tag or a store icon link. */
const TRAILING_BADGE_RE = /(?:`([^`]+)`|\[(🌱|▶\uFE0F?)\]\(([^)\s]+)\))\s*$/u

/** Split an entry line into its raw name (star included), primary URL and the rest. */
export function parseEntryLine(line: string): EntryLine | null {
  const match = ENTRY_RE.exec(line)
  if (!match) return null
  const [, rawName = '', url = '', rest = ''] = match
  return { rawName, url, rest }
}

/**
 * Collect the trailing run of badges and store icons.
 * Only the tail of the line is a badge run, so inline code used inside the
 * description (`Android/data`, `zygote_next`, ...) is not mistaken for a badge.
 */
export function extractBadges(rest: string): { badges: Badge[]; description: string } {
  const badges: Badge[] = []
  let description = rest.trimEnd()
  for (let match; (match = TRAILING_BADGE_RE.exec(description));) {
    const [, tag, icon, url] = match
    if (tag !== undefined) badges.unshift({ kind: 'tag', value: tag })
    else if (icon !== undefined && url !== undefined) {
      badges.unshift({ kind: 'store', icon: icon.replace(/\uFE0F/g, '') as StoreBadge['icon'], url })
    } else break
    description = description.slice(0, match.index).replace(/\|\s*$/, '').trimEnd()
  }
  return { badges, description }
}

/** Name, star, links and badges of one parsed entry line. */
export function describeEntry(line: EntryLine) {
  const starred = STAR_RE.test(line.rawName)
  return {
    ...line,
    name: line.rawName.replace(STAR_RE, '').trim(),
    starred,
    links: [line.url, ...[...line.rest.matchAll(LINK_RE)].flatMap((match) => match[1] ?? [])],
    tags: [...line.rest.matchAll(CODE_RE)].flatMap((match) => match[1] ?? []),
    ...extractBadges(line.rest)
  }
}

// Shared identity must not depend on entry order, recommendations or punctuation.
export function entryAnchor(name: string, url: string): string {
  let hash = 2166136261
  for (const char of url) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return 'app-' + [...name.replace(/\u2B50\uFE0F?/gu, '').trim().toLowerCase()]
    .map((char) => /[a-z0-9-]/.test(char) ? char : `_${char.codePointAt(0)!.toString(16)}_`).join('') + '-' + (hash >>> 0).toString(36)
}
