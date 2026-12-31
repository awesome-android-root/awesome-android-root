/**
 * Node-only helpers for the `docs/updates/` folder: which source files must
 * not be published, and the frontmatter-only summaries `llms.txt` and the
 * sidebar list.
 *
 * Frontmatter is parsed with the YAML engine VitePress's own frontmatter
 * parser uses (`js-yaml`, through `@11ty/gray-matter`), so the config-time
 * draft check and the build-time page can never disagree about a post: an
 * inline comment, a quoted value or `draft: True` is read the same way by
 * both.
 *
 * `node:fs` only: this module is bundled into the VitePress config, where the
 * Bun global is not defined.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { load } from 'js-yaml'
import { markdownTitle } from '../../../scripts/page-index.ts'
import { UPDATES_DIR, isDraft, parseUpdateDate } from '../shared/updates.ts'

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

/**
 * Parsed frontmatter of a source file: an inline comment, a quoted value or
 * `draft: True` reads exactly as it does in the page build.
 */
export function parseUpdateFrontmatter(markdown: string): Record<string, unknown> {
  const block = FRONTMATTER_RE.exec(markdown)?.[1]
  if (!block) return {}
  try {
    const data = load(block)
    return data !== null && typeof data === 'object' && !Array.isArray(data) ? data as Record<string, unknown> : {}
  } catch {
    // Invalid YAML: the page build fails on that file with its own location,
    // and a draft check cannot guess what a broken document meant.
    return {}
  }
}

/** True when the frontmatter of a source file sets `draft: true`. */
export const isDraftMarkdown = (markdown: string): boolean => isDraft(parseUpdateFrontmatter(markdown))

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

export interface UpdateSummary {
  /** Route of the published post, for example `/updates/2026-12-31-example`. */
  route: string
  title: string
  date: Date
}

/**
 * Published posts, newest first, read from frontmatter alone. A new file in
 * docs/updates/ needs no manual `llms.txt` or sidebar entry.
 */
export function publishedUpdateSummaries(srcDir: string): UpdateSummary[] {
  const dir = join(srcDir, UPDATES_DIR)
  const unpublished = new Set(unpublishedUpdateFiles(srcDir))
  return markdownFiles(dir)
    .filter((name) => name !== 'index.md' && !unpublished.has(`${UPDATES_DIR}/${name}`))
    .map((name) => {
      const markdown = read(join(dir, name))
      const frontmatter = parseUpdateFrontmatter(markdown)
      const title = typeof frontmatter.title === 'string' ? frontmatter.title.trim() : ''
      return {
        route: `/${UPDATES_DIR}/${name.replace(/\.md$/, '')}`,
        title: title || markdownTitle(markdown) || name,
        date: parseUpdateDate(frontmatter.date, `${UPDATES_DIR}/${name}`)
      }
    })
    .toSorted((a, b) => b.date.getTime() - a.date.getTime() || a.route.localeCompare(b.route))
}
