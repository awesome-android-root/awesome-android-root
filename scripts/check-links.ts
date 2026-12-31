#!/usr/bin/env bun
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { createMarkdownRenderer } from 'vitepress'
import type { MarkdownRenderer } from 'vitepress'
import type Token from 'markdown-it/lib/token.mjs'
import { markdownOptions } from '../docs/.vitepress/markdown/index.ts'

export interface Link { href: string; line: number }
export interface MarkdownLinks { anchors: Set<string>; links: Link[] }
export interface LinkCheckResult {
  /** Internal links actually resolved (external links are skipped, never counted here). */
  checked: number
  /** External links seen and skipped by this internal checker. */
  externalSkipped: number
  errors: string[]
}

/** Root-relative files the build generates, not source or public files: the
 * VitePress sitemap and the updates feeds written by docs/.vitepress/site/updates-feed.ts. */
export const GENERATED_SITE_FILES: ReadonlySet<string> = new Set([
  '/sitemap.xml',
  '/updates/feed.xml',
  '/updates/atom.xml',
  '/updates/feed.json'
])

/** External destinations (`https:`, `mailto:`, `tel:`, protocol-relative): never resolved or rewritten. */
export const isExternalHref = (href: string): boolean => /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)

export const inside = (root: string, file: string): boolean => {
  const path = relative(root, file)
  return path !== '..' && !path.startsWith(`..${sep}`) && !isAbsolute(path)
}
const isFile = (file: string): boolean => statSync(file, { throwIfNoEntry: false })?.isFile() === true

/** Use the site's actual token stream: no copied slugifier or link regex. */
export function analyzeMarkdown(md: MarkdownRenderer, text: string, relativePath: string): MarkdownLinks {
  const anchors = new Set<string>()
  const links: Link[] = []
  const visit = (tokens: Token[], parentLine = 1) => {
    for (const token of tokens) {
      const line = token.map ? token.map[0] + 1 : parentLine
      const id = token.attrGet('id')
      if (id) anchors.add(id)
      const href = token.type === 'link_open' ? token.attrGet('href') : token.type === 'image' ? token.attrGet('src') : null
      if (href && !token.attrGet('class')?.split(/\s+/).includes('header-anchor')) links.push({ href, line })
      // Static HTML IDs are also valid destinations. Do not inspect code tokens
      // or HTML comments, which can contain examples rather than real anchors.
      if (token.type === 'html_inline' || token.type === 'html_block') {
        for (const match of token.content.replace(/<!--[\s\S]*?-->/g, '').matchAll(/\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/g)) {
          anchors.add(match[1] ?? match[2] ?? '')
        }
      }
      if (token.children) visit(token.children, line)
    }
  }
  visit(md.parse(text, { relativePath }))
  return { anchors, links }
}

export interface HrefParts {
  /** Raw path as written, without query or fragment. */
  rawPath: string
  /** Raw `?query`, including the `?`, or an empty string. */
  query: string
  /** Raw `#fragment`, including the `#`, or an empty string. */
  hash: string
  /** Percent-decoded path used for file lookup. */
  path: string
  /** Percent-decoded fragment used for anchor lookup. */
  anchor: string
}

/** Split a local href; throws URIError on invalid percent-encoding. */
export function splitHref(href: string): HrefParts {
  const hashIndex = href.indexOf('#')
  const hash = hashIndex < 0 ? '' : href.slice(hashIndex)
  const beforeHash = hashIndex < 0 ? href : href.slice(0, hashIndex)
  const queryIndex = beforeHash.indexOf('?')
  const rawPath = queryIndex < 0 ? beforeHash : beforeHash.slice(0, queryIndex)
  const query = queryIndex < 0 ? '' : beforeHash.slice(queryIndex)
  return { rawPath, query, hash, path: decodeURIComponent(rawPath), anchor: decodeURIComponent(hash.slice(1)) }
}

/**
 * Resolve a decoded local link path written in `source` to a source page or
 * public asset, the way VitePress routes it: `./page.md`, `./page`,
 * `page.html`, `./dir/` (its index.md), root-relative and base-prefixed paths.
 */
export function resolveLocalTarget(docs: string, path: string, source: string, base = '/'): string | undefined {
  // Pagefind/cleanUrls and source .md links must resolve to the same page.
  if (base !== '/' && path.startsWith(base)) path = '/' + path.slice(base.length)
  const absolute = path.startsWith('/')
  const stem = resolve(absolute ? docs : dirname(source), absolute ? path.slice(1) : path)
  if (!inside(docs, stem)) return undefined
  const clean = stem.replace(/\.html$/, '.md')
  const page = [clean, `${clean}.md`, join(clean, 'index.md')].find(isFile)
  if (page) return page
  const publicDir = join(docs, 'public')
  const publicFile = resolve(publicDir, path.replace(/^\//, ''))
  return inside(publicDir, publicFile) && isFile(publicFile) ? publicFile : undefined
}

export interface ConfigLink { location: string; href: string }

/** Extract link entries from VitePress nav and sidebar trees for link/anchor validation. */
export function navigationLinks(navItems: unknown, sidebarConfig: unknown, base = '/'): ConfigLink[] {
  const out: ConfigLink[] = []
  const withBase = (href: string) => base !== '/' && href.startsWith('/') && !href.startsWith(base)
    ? base.replace(/\/$/, '') + href
    : href
  const walk = (node: unknown, trail: string) => {
    if (Array.isArray(node)) return node.forEach((item) => walk(item, trail))
    if (!node || typeof node !== 'object') return
    const { text, link, items } = node as Record<string, unknown>
    const label = typeof text === 'string' && text ? `${trail}/${text}` : trail
    if (typeof link === 'string' && link) out.push({ location: `sidebar.ts:${label}`, href: withBase(link) })
    walk(items, label)
  }
  walk(navItems, 'nav')
  if (sidebarConfig && typeof sidebarConfig === 'object' && !Array.isArray(sidebarConfig)) {
    for (const [key, group] of Object.entries(sidebarConfig)) {
      walk(group, `sidebar/${key.replace(/^\/|\/$/g, '') || 'root'}`)
    }
  } else walk(sidebarConfig, 'sidebar')
  return out
}

/** Check source routes/public assets; no built site, network or Python needed. */
export async function checkLinks(docs: string, base = '/', extraLinks: readonly ConfigLink[] = []): Promise<LinkCheckResult> {
  docs = resolve(docs)
  const md = await createMarkdownRenderer(docs, markdownOptions, base)
  const analyses = new Map<string, MarkdownLinks>()
  const analyze = (file: string): MarkdownLinks => {
    let analysis = analyses.get(file)
    if (!analysis) {
      analysis = analyzeMarkdown(md, readFileSync(file, 'utf8'), relative(docs, file).split(sep).join('/'))
      analyses.set(file, analysis)
    }
    return analysis
  }

  const files = readdirSync(docs, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.md') && !file.split(sep).some((part) => part.startsWith('.') || part === 'public' || part === 'node_modules'))
    .toSorted()
  const errors: string[] = []
  let checked = 0
  let externalSkipped = 0

  const verify = (location: string, href: string, source: string) => {
    // External links are not resolved here and must not inflate the checked
    // count; they are reported separately (and validated by
    // scripts/check-external-links.ts in its own runs).
    if (isExternalHref(href)) { externalSkipped++; return }
    checked++
    let parts: HrefParts
    try {
      parts = splitHref(href)
    } catch {
      errors.push(`${location}: invalid URL encoding in "${href}"`)
      return
    }
    // Generated by VitePress, not a source/public file. No blanket allowance
    // for /images/: typos and missing assets must fail like other local links.
    const sitePath = base !== '/' && parts.path.startsWith(base) ? '/' + parts.path.slice(base.length) : parts.path
    if (GENERATED_SITE_FILES.has(sitePath) && !parts.anchor) return
    const target = parts.path ? resolveLocalTarget(docs, parts.path, source, base) : source
    if (!target) errors.push(`${location}: broken link "${href}"`)
    else if (parts.anchor && extname(target) === '.md' && !analyze(target).anchors.has(parts.anchor)) {
      errors.push(`${location}: missing anchor #${parts.anchor} on ${relative(docs, target).split(sep).join('/')}`)
    }
  }

  for (const name of files) {
    const source = join(docs, name)
    for (const { href, line } of analyze(source).links) {
      verify(`${name.split(sep).join('/')}:${line}`, href, source)
    }
  }
  const rootSource = join(docs, 'index.md')
  for (const { location, href } of extraLinks) verify(location, href, rootSource)
  return { checked, externalSkipped, errors }
}

if (import.meta.main) {
  const base = process.env.SITE_BASE || '/'
  const { nav, sidebar } = await import('../docs/.vitepress/site/sidebar.ts')
  const result = await checkLinks(resolve(import.meta.dirname, '../docs'), base, navigationLinks(nav, sidebar, base))
  console.log(`checked ${result.checked} internal Markdown, nav, and sidebar links (skipped ${result.externalSkipped} external)`)
  if (result.errors.length) {
    for (const error of result.errors) console.error(error)
    process.exitCode = 1
  } else console.log('all internal links and anchors OK')
}
