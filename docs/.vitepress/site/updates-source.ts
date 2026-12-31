/**
 * Node-only helpers for the `docs/updates/` folder: which source files must
 * not be published, and the frontmatter-only summaries `llms.txt` lists.
 *
 * `node:fs` only: this module is bundled into the VitePress config, where the
 * Bun global is not defined.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { frontmatterTitle, markdownTitle } from '../../../scripts/page-index.ts'
import { UPDATES_DIR, parseUpdateDate } from '../shared/updates.ts'

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---/

const read = (file: string): string => {
  try {
    return readFileSync(file, 'utf8')
  } catch {
    return ''
  }
}

/** Markdown file paths under a directory, relative to it and slash-separated. */
function markdownFiles(dir: string): string[] {
  try {
    return readdirSync(dir, { recursive: true, encoding: 'utf8' })
      .map((name) => name.replaceAll('\\', '/'))
      .filter((name) => name.endsWith('.md'))
      .toSorted()
  } catch {
    // The folder is optional: a site without /updates still builds.
    return []
  }
}

/** True when the frontmatter block of a source file sets `draft: true`. */
export function isDraftMarkdown(markdown: string): boolean {
  return /^draft:\s*(?:true|yes)\s*$/m.test(FRONTMATTER_RE.exec(markdown)?.[1] ?? '')
}

/**
 * Source paths, relative to `docs/`, that VitePress must not build: drafts and
 * any file or folder starting with `_`, such as `_template.md`. Excluded pages
 * get no route, no feed item, no sitemap entry and no search entry.
 */
export function unpublishedUpdateFiles(srcDir: string): string[] {
  const dir = join(srcDir, UPDATES_DIR)
  return markdownFiles(dir)
    .filter((name) => name.split('/').some((part) => part.startsWith('_')) || isDraftMarkdown(read(join(dir, name))))
    .map((name) => `${UPDATES_DIR}/${name}`)
}

/** Scalar frontmatter value of a key, with surrounding quotes removed. */
function frontmatterValue(markdown: string, key: string): string | undefined {
  const frontmatter = FRONTMATTER_RE.exec(markdown)?.[1] ?? ''
  return new RegExp(`^${key}:\\s*(.+?)\\s*$`, 'm').exec(frontmatter)?.[1]?.replace(/^(['"])(.*)\1$/, '$2')
}

export interface UpdateSummary {
  /** Route of the published post, for example `/updates/2026-12-31-example`. */
  route: string
  title: string
  date: Date
}

/**
 * Published posts, newest first, read from frontmatter alone. `llms.ts` uses
 * this so a new file in docs/updates/ needs no manual `llms.txt` entry.
 */
export function publishedUpdateSummaries(srcDir: string): UpdateSummary[] {
  const dir = join(srcDir, UPDATES_DIR)
  const unpublished = new Set(unpublishedUpdateFiles(srcDir))
  return markdownFiles(dir)
    .filter((name) => name !== 'index.md' && !unpublished.has(`${UPDATES_DIR}/${name}`))
    .map((name) => {
      const markdown = read(join(dir, name))
      return {
        route: `/${UPDATES_DIR}/${name.replace(/\.md$/, '')}`,
        title: frontmatterTitle(markdown) ?? markdownTitle(markdown) ?? name,
        date: parseUpdateDate(frontmatterValue(markdown, 'date'), `${UPDATES_DIR}/${name}`)
      }
    })
    .toSorted((a, b) => b.date.getTime() - a.date.getTime() || a.route.localeCompare(b.route))
}
