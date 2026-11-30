#!/usr/bin/env bun
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { createMarkdownRenderer } from 'vitepress'
import type { MarkdownRenderer } from 'vitepress'
import type Token from 'markdown-it/lib/token.mjs'
import { markdownOptions } from '../docs/.vitepress/markdown/index.ts'

interface Link { href: string; line: number }
export interface MarkdownLinks { anchors: Set<string>; links: Link[] }
export interface LinkCheckResult { checked: number; errors: string[] }

/** Use the site's actual token stream: no copied slugifier or link regex. */
export function analyzeMarkdown(md: MarkdownRenderer, text: string, relativePath: string): MarkdownLinks {
  const anchors = new Set<string>()
  const links: Link[] = []
  function visit(tokens: Token[], parentLine = 1): void {
    for (const token of tokens) {
      const line = token.map ? token.map[0] + 1 : parentLine
      const id = token.attrGet('id')
      if (id) anchors.add(id)
      const href = token.type === 'link_open' ? token.attrGet('href') : token.type === 'image' ? token.attrGet('src') : null
      if (href && !token.attrGet('class')?.split(/\s+/).includes('header-anchor')) links.push({ href, line })
      // Static HTML IDs are also valid destinations. Do not inspect code tokens
      // or HTML comments, which can contain examples rather than real anchors.
      if (token.type === 'html_inline' || token.type === 'html_block') {
        const html = token.content.replace(/<!--[\s\S]*?-->/g, '')
        for (const match of html.matchAll(/\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/g)) anchors.add(match[1] ?? match[2])
      }
      if (token.children) visit(token.children, line)
    }
  }
  visit(md.parse(text, { relativePath }))
  return { anchors, links }
}

export const inside = (root: string, file: string): boolean => {
  const path = relative(root, file)
  return path !== '..' && !path.startsWith(`..${sep}`) && !isAbsolute(path)
}
const isFile = (file: string): boolean => statSync(file, { throwIfNoEntry: false })?.isFile() === true

/** External destinations (`https:`, `mailto:`, `tel:`, protocol-relative): never resolved or rewritten. */
/** Root-relative files VitePress generates in the build output, not source or public files. */
export const GENERATED_SITE_FILES: ReadonlySet<string> = new Set(['/sitemap.xml'])

export const isExternalHref = (href: string): boolean => /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)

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
  const beforeHash = hashIndex < 0 ? href : href.slice(0, hashIndex)
  const hash = hashIndex < 0 ? '' : href.slice(hashIndex)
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
  for (const candidate of [clean, `${clean}.md`, join(clean, 'index.md')]) {
    if (isFile(candidate)) return candidate
  }
  const publicFile = resolve(docs, 'public', path.replace(/^\//, ''))
  if (inside(join(docs, 'public'), publicFile) && isFile(publicFile)) return publicFile
  return undefined
}

export interface ConfigLink { location: string; href: string }

/** Extract link entries from VitePress nav and sidebar trees for link/anchor validation. */
export function navigationLinks(navItems: unknown, sidebarConfig: unknown, base = '/'): ConfigLink[] {
  const out: ConfigLink[] = []
  const prefixBase = (href: string) => (base !== '/' && href.startsWith('/') && !href.startsWith(base) ? base.replace(/\/$/, '') + href : href)
  const walk = (node: unknown, trail: string) => {
    if (!node) return
    if (Array.isArray(node)) {
      for (const item of node) walk(item, trail)
      return
    }
    if (typeof node === 'object') {
      const rec = node as Record<string, unknown>
      const label = typeof rec.text === 'string' && rec.text ? `${trail}/${rec.text}` : trail
      if (typeof rec.link === 'string' && rec.link) {
        out.push({ location: `sidebar.ts:${label}`, href: prefixBase(rec.link) })
      }
      if (rec.items) walk(rec.items, label)
    }
  }
  walk(navItems, 'nav')
  if (sidebarConfig && typeof sidebarConfig === 'object' && !Array.isArray(sidebarConfig)) {
    for (const [key, group] of Object.entries(sidebarConfig as Record<string, unknown>)) {
      walk(group, `sidebar/${key.replace(/^\/|\/$/g, '') || 'root'}`)
    }
  } else {
    walk(sidebarConfig, 'sidebar')
  }
  return out
}

/** Check source routes/public assets; no built site, network or Python needed. */
export async function checkLinks(docs: string, base = '/', extraLinks: readonly ConfigLink[] = []): Promise<LinkCheckResult> {
  docs = resolve(docs)
  const md = await createMarkdownRenderer(docs, markdownOptions, base)
  const analyses = new Map<string, MarkdownLinks>()
  const analyzeFile = (file: string) => {
    let analysis = analyses.get(file)
    if (!analysis) {
      analysis = analyzeMarkdown(md, readFileSync(file, 'utf8'), relative(docs, file).split(sep).join('/'))
      analyses.set(file, analysis)
    }
    return analysis
  }
  const findTarget = (path: string, source: string) => resolveLocalTarget(docs, path, source, base)

  const files = readdirSync(docs, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.md') && !file.split(sep).some((part) => part.startsWith('.') || part === 'public' || part === 'node_modules'))
    .toSorted()
  const errors: string[] = []
  let checked = 0
  const verifyHref = (location: string, href: string, source: string) => {
    if (isExternalHref(href)) return
    checked++
    let path: string
    let anchor: string
    try {
      ({ path, anchor } = splitHref(href))
    } catch {
      errors.push(`${location}: invalid URL encoding in "${href}"`)
      return
    }
    // Generated by VitePress, not a source/public file. No blanket allowance
    // for /images/: typos and missing assets must fail like other local links.
    const sitePath = base !== '/' && path.startsWith(base) ? '/' + path.slice(base.length) : path
    if (GENERATED_SITE_FILES.has(sitePath) && !anchor) return
    const target = path ? findTarget(path, source) : source
    if (!target) {
      errors.push(`${location}: broken link "${href}"`)
    } else if (anchor && extname(target) === '.md' && !analyzeFile(target).anchors.has(anchor)) {
      errors.push(`${location}: missing anchor #${anchor} on ${relative(docs, target).split(sep).join('/')}`)
    }
  }
  for (const name of files) {
    const source = join(docs, name)
    const current = analyzeFile(source)
    for (const { href, line } of current.links) {
      verifyHref(`${name.split(sep).join('/')}:${line}`, href, source)
    }
  }
  const rootSource = join(docs, 'index.md')
  for (const { location, href } of extraLinks) {
    verifyHref(location, href, rootSource)
  }
  return { checked, errors }
}

if (import.meta.main) {
  const base = process.env.SITE_BASE || '/'
  const { nav, sidebar } = await import('../docs/.vitepress/site/sidebar.ts')
  const result = await checkLinks(resolve(import.meta.dirname, '../docs'), base, navigationLinks(nav, sidebar, base))
  console.log(`checked ${result.checked} internal Markdown, nav, and sidebar links`)
  if (result.errors.length) {
    for (const error of result.errors) console.error(error)
    process.exitCode = 1
  } else console.log('all internal links and anchors OK')
}
