/**
 * Checks the AI-readable files of a finished build (`bun run docs:build`):
 * llms.txt, llms-full.txt and the per-page Markdown copies. Links are parsed
 * and resolved with the link checker's own helpers, so the rules match
 * `bun run check:links`.
 */
import { beforeAll, describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { createMarkdownRenderer } from 'vitepress'
import type { MarkdownRenderer } from 'vitepress'
import { LLMS_DESCRIPTION, LLMS_SECTIONS } from '../docs/.vitepress/site/llms.ts'
import { unpublishedUpdateFiles } from '../docs/.vitepress/site/updates-source.ts'
import { analyzeMarkdown, isExternalHref, resolveLocalTarget, splitHref } from '../scripts/check-links.ts'
import { documentEnd, documentStart, withBase } from '../scripts/llms-output.ts'
import { pageLocations } from '../scripts/page-index.ts'
import type { PageIndexEntry } from '../scripts/page-index.ts'

const base = process.env.SITE_BASE || '/'
const DOCS = resolve(import.meta.dirname, '../docs')
const DIST = join(DOCS, '.vitepress/dist')
const ORIGIN = 'https://awesome-android-root.xyz'
const baseUrl = new URL(withBase(base, '/'), ORIGIN).toString()
const read = (file: string) => readFileSync(join(DIST, file), 'utf8')
const isFile = (file: string) => statSync(file, { throwIfNoEntry: false })?.isFile() === true
const sitePath = (pathname: string) => decodeURIComponent(base === '/' ? pathname : pathname.slice(base.length - 1))
/** Drafts and `_` files under docs/updates are excluded from the build. */
const UNPUBLISHED_UPDATES = new Set(unpublishedUpdateFiles(DOCS))

if (!existsSync(join(DIST, 'llms-full.txt'))) throw new Error('Run `bun run docs:build` before this suite')

/** Every page VitePress publishes, including 404 and the generated count page. */
const SOURCE_PAGES = readdirSync(DOCS, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.md') && !file.split(sep).some((part) => part.startsWith('.') || part === 'public' || part === 'node_modules'))
  .map((file) => file.split(sep).join('/'))
  .filter((file) => !UNPUBLISHED_UPDATES.has(file))
const LISTED = (JSON.parse(read('page-index.json')) as { pages: PageIndexEntry[] }).pages
const markdownUrls = LISTED.map((entry) => withBase(base, entry.markdown))
const pageByMarkdown = new Map(SOURCE_PAGES.map((page) => [withBase(base, pageLocations(page).markdown), page]))

let md: MarkdownRenderer
beforeAll(async () => { md = await createMarkdownRenderer(DOCS, {}, base) })

describe('llms.txt', () => {
  const text = read('llms.txt')

  test('has a title, summary and descriptive sections listing every page and the full bundle once', () => {
    expect(text).toStartWith(`# Awesome Android Root\n\n> ${LLMS_DESCRIPTION}\n`)
    expect(text).toContain(`\n\nBase URL: ${baseUrl}\n\n`)
    expect([...(text.match(/^## .+$/gm) ?? [])]).toEqual([...LLMS_SECTIONS.map((section) => `## ${section.text}`), '## Full Documentation Bundle'])
    const links = [...text.matchAll(/^- \[[^\]]+\]\(([^)\s]+)\)/gm)].map((match) => match[1] ?? '')
    expect(links.toSorted()).toEqual([...markdownUrls, withBase(base, '/llms-full.txt')].toSorted())
    for (const link of links) expect(isFile(join(DIST, sitePath(link)))).toBe(true)
  })

  test('stays discoverable from the homepage', () => {
    expect(read('index.html')).toMatch(new RegExp(`<link [^>]*href="${withBase(base, '/llms.txt')}"[^>]*rel="describedby"|<link [^>]*rel="describedby"[^>]*href="${withBase(base, '/llms.txt')}"`))
  })
})

test('llms-full.txt opens with a directory, then holds every listed page once, identical to its Markdown copy', () => {
  const text = read('llms-full.txt')
  const total = LISTED.length
  const firstDocument = text.indexOf(`<!-- document 1 of ${total}: `)
  expect(text).toStartWith(`# Awesome Android Root\n\n> ${LLMS_DESCRIPTION}\n`)
  expect(firstDocument).toBeGreaterThan(text.indexOf('## Document Directory'))
  const order = [...text.slice(0, firstDocument).matchAll(/^\d+\. \[.+\]\((\S+)\) \(rendered at `\S+`\)$/gm)].map((match) => match[1] ?? '')
  expect(order.toSorted()).toEqual(markdownUrls.toSorted())

  let position = firstDocument
  order.forEach((url, index) => {
    const start = `${documentStart(index + 1, total, url)}\n`
    const end = `\n${documentEnd(index + 1, total)}\n`
    expect(text.startsWith(start, position)).toBe(true)
    const contentEnd = text.indexOf(end, position)
    expect(text.slice(position + start.length, contentEnd)).toBe(read(sitePath(url)).trimEnd())
    position = contentEnd + end.length + (index < total - 1 ? 1 : 0)
  })
  expect(position).toBe(text.length)
})

/** What a source link means, resolved from its source file as VitePress routes it. */
function sourceMeaning(href: string, page: string): string {
  if (isExternalHref(href) || href.startsWith('#')) return href
  const { path, hash } = splitHref(href)
  const target = resolveLocalTarget(DOCS, path, join(DOCS, page), base)
  if (!target) return `site ${base !== '/' && path.startsWith(base) ? path.slice(base.length - 1) : path}${hash}`
  const file = relative(DOCS, target).split(sep).join('/')
  return file.startsWith('public/') ? `file /${file.slice('public/'.length)}${hash}` : `page ${file}${hash}`
}

/**
 * What a link in a published copy means to a client resolving it against the
 * copy's own URL. Only a page's Markdown URL counts as that page, not its HTML route.
 */
function publishedMeaning(href: string, page: string): string {
  if (isExternalHref(href) || href.startsWith('#')) return href
  const url = new URL(href, `${ORIGIN}${withBase(base, pageLocations(page).markdown)}`)
  const target = pageByMarkdown.get(decodeURIComponent(url.pathname))
  if (target) return `page ${target}${url.hash}`
  const path = sitePath(url.pathname)
  return isFile(join(DOCS, 'public', path)) ? `file ${path}${url.hash}` : `site ${path}${url.hash}`
}

test('every Markdown copy links to the same pages, files and anchors as its source, via published Markdown URLs', () => {
  for (const page of SOURCE_PAGES) {
    const source = analyzeMarkdown(md, readFileSync(join(DOCS, page), 'utf8'), page).links.map(({ href }) => sourceMeaning(href, page))
    const copy = read(pageLocations(page).markdown).replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
    const published = analyzeMarkdown(md, copy, page).links.map(({ href }) => publishedMeaning(href, page))
    expect({ page, links: published }).toEqual({ page, links: source })
  }
})
