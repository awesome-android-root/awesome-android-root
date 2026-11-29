/**
 * Build-time finishing pass for the AI-readable outputs of vitepress-plugin-llms.
 *
 * The plugin copies each source page verbatim to its Markdown endpoint and
 * joins those copies into `llms-full.txt`. A copy is not always published in
 * its source directory: `rooting-guides/index.md` is served at
 * `/rooting-guides.md`, so its `./magisk-guide.md` link would resolve to
 * `/magisk-guide.md` there. Links written as clean routes (`/faqs`,
 * `./system#vbmeta-mods`) also lead agents to HTML instead of Markdown.
 *
 * After the plugin has written its files, this pass:
 *
 * 1. Rewrites every internal link in each per-page copy, resolved from the
 *    page's source file exactly as VitePress resolves it
 *    (`resolveLocalTarget`), to the target's published Markdown endpoint
 *    (`pageLocations`). Queries and fragments are kept as written; external
 *    URLs, standalone fragments and links inside code are never touched.
 * 2. Rebuilds `llms-full.txt` from the same rewritten copies, in the plugin's
 *    order, behind a short introduction and a document directory, with
 *    explicit markers between documents.
 * 3. Promotes the plugin's `###` section headings in `llms.txt` to the `##`
 *    file-list sections that llmstxt.org specifies.
 *
 * node:fs APIs only: this module is bundled into VitePress's config, where the
 * Bun global is not defined.
 */
import { readFile, writeFile } from 'node:fs/promises'
import { join, relative, resolve, sep } from 'node:path'
import { createMarkdownRenderer } from 'vitepress'
import type { MarkdownRenderer } from 'vitepress'
import type Token from 'markdown-it/lib/token.mjs'
import { markdownOptions } from '../docs/.vitepress/markdown/index.ts'
import { inside, isExternalHref, resolveLocalTarget, splitHref, GENERATED_SITE_FILES } from './check-links.ts'
import { buildPageIndex, pageLocations, UNLISTED_PAGES } from './page-index.ts'
import type { PageIndexEntry } from './page-index.ts'

export interface LinkContext {
  /** Absolute VitePress source directory. */
  docs: string
  /** Configured site base, for example `/`. */
  base: string
  /** Published source pages, relative and POSIX, for example `rooting-guides/index.md`. */
  published: ReadonlySet<string>
}

export interface LlmsSectionLike {
  text: string
  items: readonly { link: string }[]
}

/** Separator vitepress-plugin-llms puts between the copies in `llms-full.txt`. */
export const PLUGIN_BUNDLE_SEPARATOR = '\n---\n\n'

const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---\r?\n/
/** An inline link or image destination after `](`: `<...>`, or raw with balanced parentheses. */
const INLINE_DESTINATION = /\]\(\s*(<(?:[^<>\n\\]|\\.)*>|(?!<)(?:[^\s()\\]|\\.|\((?:[^\s()\\]|\\.)*\))+)/g

export const withBase = (base: string, path: string): string =>
  base === '/' ? path : `${base.replace(/\/$/, '')}${path}`

/**
 * The published URL an internal link written in `relativePath` should use, or
 * undefined when the link must stay as written: external URLs, `mailto:`,
 * `tel:`, protocol-relative and standalone `#fragment` links, unresolvable
 * paths, and root-relative links to public or generated files when the base
 * is `/`.
 */
export function markdownDestination(destination: string, relativePath: string, context: LinkContext): string | undefined {
  if (!destination || destination.startsWith('#') || isExternalHref(destination)) return undefined
  let parts: ReturnType<typeof splitHref>
  try { parts = splitHref(destination) } catch { return undefined }
  if (!parts.path) return undefined
  const target = resolveLocalTarget(context.docs, parts.path, join(context.docs, relativePath), context.base)
  const publicDir = join(context.docs, 'public')
  let path: string
  if (!target) {
    // Build-generated files such as /sitemap.xml exist only in the output, so
    // they cannot resolve against docs/. Like public files, they live at the
    // site root and only need the base.
    if (!parts.rawPath.startsWith('/') || !GENERATED_SITE_FILES.has(parts.path) || context.base === '/') return undefined
    path = parts.rawPath
  } else if (inside(publicDir, target)) {
    // Public files are served from the site root. Root-relative links already
    // name that path and only need the base; relative ones need resolving.
    if (parts.rawPath.startsWith('/')) {
      if (context.base === '/' || parts.rawPath.startsWith(context.base)) return undefined
      path = parts.rawPath
    } else path = `/${relative(publicDir, target).split(sep).map(encodeURIComponent).join('/')}`
  } else {
    const page = relative(context.docs, target).split(sep).join('/')
    if (!context.published.has(page)) return undefined
    path = encodeURI(pageLocations(page).markdown)
  }
  const next = withBase(context.base, path) + parts.query + parts.hash
  return next === destination ? undefined : next
}

interface LinkToken { href: string; map: [number, number] }

/** Link and image destinations with the source lines of their inline block. */
function linkTokens(tokens: Token[]): LinkToken[] {
  const links: LinkToken[] = []
  let blockMap: [number, number] = [0, 0]
  for (const token of tokens) {
    if (token.map) blockMap = [token.map[0], token.map[1]]
    if (token.type !== 'inline' || !token.children) continue
    const map = blockMap
    for (const child of token.children) {
      const href = child.type === 'link_open' ? child.attrGet('href') : child.type === 'image' ? child.attrGet('src') : null
      if (href !== null && !child.attrGet('class')?.split(/\s+/).includes('header-anchor')) links.push({ href, map })
    }
  }
  return links
}

/** Content that a link rewrite must never change: text, code and raw HTML. */
function contentSignature(tokens: Token[]): string[] {
  const signature: string[] = []
  const visit = (list: Token[]) => {
    for (const token of list) {
      if (['text', 'code_inline', 'code_block', 'fence', 'html_inline', 'html_block'].includes(token.type)) {
        signature.push(`${token.type}:${token.info}:${token.content}`)
      }
      if (token.children) visit(token.children)
    }
  }
  visit(tokens)
  return signature
}

const formatDestination = (url: string): string => (/[\s()<>]/.test(url) ? `<${url.replace(/[<>]/g, encodeURIComponent)}>` : url)

export interface RewriteResult { markdown: string; rewritten: number }

/**
 * Rewrite the internal links of one Markdown document (a per-page copy) that
 * came from source page `relativePath`. The frontmatter is kept byte for byte.
 * VitePress's own token stream decides what is a link, so code fences, code
 * spans and HTML are never rewritten; the result is re-parsed to prove it.
 */
export function rewriteMarkdownLinks(md: MarkdownRenderer, markdown: string, relativePath: string, context: LinkContext): RewriteResult {
  const frontmatter = FRONTMATTER.exec(markdown)?.[0] ?? ''
  const body = markdown.slice(frontmatter.length)
  const env = { relativePath }
  const tokens = md.parse(body, env)

  // Expected rewrites per source line range, merged where ranges overlap.
  const ranges: { start: number; end: number; counts: Map<string, number> }[] = []
  for (const { href, map } of linkTokens(tokens)) {
    if (markdownDestination(href, relativePath, context) === undefined) continue
    let range = ranges.find((candidate) => map[0] < candidate.end && candidate.start < map[1])
    if (!range) ranges.push(range = { start: map[0], end: map[1], counts: new Map() })
    range.start = Math.min(range.start, map[0])
    range.end = Math.max(range.end, map[1])
    range.counts.set(href, (range.counts.get(href) ?? 0) + 1)
  }
  if (ranges.length === 0) return { markdown, rewritten: 0 }

  const lines = body.split('\n')
  let rewritten = 0
  for (const { start, end, counts } of ranges) {
    const segment = lines.slice(start, end).join('\n')
    const matches = [...segment.matchAll(INLINE_DESTINATION)].map((match) => {
      const raw = match[1]
      const destination = md.utils.unescapeAll(raw.startsWith('<') ? raw.slice(1, -1) : raw)
      return { match, raw, destination, href: md.normalizeLink(destination) }
    })
    for (const [href, expected] of counts) {
      const found = matches.filter((match) => match.href === href).length
      // More candidates than links means link-like text in code; fewer means
      // reference-style or other syntax this pass cannot locate safely.
      if (found !== expected) {
        throw new Error(`${relativePath}:${start + 1}: cannot rewrite link "${href}" (found ${found} candidate(s), expected ${expected}); use an inline [text](link)`)
      }
    }
    let output = ''
    let last = 0
    for (const { match, raw, destination, href } of matches) {
      if (!counts.has(href)) continue
      const next = markdownDestination(destination, relativePath, context)
      if (next === undefined) throw new Error(`${relativePath}:${start + 1}: link "${raw}" does not resolve like its token "${href}"`)
      const offset = match.index + match[0].length - raw.length
      output += segment.slice(last, offset) + formatDestination(next)
      last = offset + raw.length
      rewritten++
    }
    output += segment.slice(last)
    lines.splice(start, end - start, ...output.split('\n'))
  }

  const nextBody = lines.join('\n')
  const nextTokens = md.parse(nextBody, { relativePath })
  const before = contentSignature(tokens)
  const after = contentSignature(nextTokens)
  if (linkTokens(nextTokens).length !== linkTokens(tokens).length || before.length !== after.length || before.some((entry, index) => entry !== after[index])) {
    throw new Error(`${relativePath}: link rewrite changed content other than link destinations`)
  }
  return { markdown: frontmatter + nextBody, rewritten }
}

/**
 * Split the plugin's `llms-full.txt` back into the per-page copies it joined,
 * returning their keys in bundle order. Copies are matched byte for byte, so
 * a `---` inside a document can never be mistaken for a boundary. Throws if
 * the bundle contains anything else, or a copy twice.
 */
export function splitPluginBundle(bundle: string, copies: ReadonlyMap<string, string>): string[] {
  const order: string[] = []
  let position = 0
  while (position < bundle.length) {
    if (order.length > 0) {
      if (!bundle.startsWith(PLUGIN_BUNDLE_SEPARATOR, position)) throw new Error(`llms-full.txt: expected a document separator at offset ${position}`)
      position += PLUGIN_BUNDLE_SEPARATOR.length
    }
    const key = [...copies.keys()].find((candidate) => !order.includes(candidate) && bundle.startsWith(copies.get(candidate)!, position))
    if (key === undefined) throw new Error(`llms-full.txt: content at offset ${position} does not match any unused Markdown copy`)
    order.push(key)
    position += copies.get(key)!.length
  }
  return order
}

interface BundleDocument {
  entry: PageIndexEntry
  /** Final Markdown of the document, including its frontmatter. */
  markdown: string
}

interface BundleOptions {
  title: string
  description: string
  /** Site origin used to resolve root-relative links, for example `https://example.org`. */
  origin: string
  base: string
  sections: readonly LlmsSectionLike[]
  documents: readonly BundleDocument[]
}

export const documentStart = (index: number, total: number, url: string): string => `<!-- document ${index} of ${total}: ${url} -->`
export const documentEnd = (index: number, total: number): string => `<!-- end of document ${index} of ${total} -->`

const sameRoute = (link: string, route: string) => link.replace(/\/$/, '') === route.replace(/\/$/, '')

/** The full bundle: introduction, one document directory, then every document between markers. */
function composeFullBundle({ title, description, origin, base, sections, documents }: BundleOptions): string {
  const total = documents.length
  const sectionOf = (route: string) => sections.find((section) => section.items.some((item) => sameRoute(item.link, route)))?.text ?? 'Other'
  const directory: string[] = []
  let current: string | undefined
  documents.forEach(({ entry }, index) => {
    const section = sectionOf(entry.route)
    if (section !== current) {
      directory.push(`${directory.length ? '\n' : ''}### ${section}\n`)
      current = section
    }
    directory.push(`${index + 1}. [${entry.title}](${withBase(base, entry.markdown)}) (rendered at \`${withBase(base, entry.route)}\`)`)
  })
  const intro = `# ${title}

> ${description}

This is the full documentation bundle: the complete Markdown of all ${total} documentation pages published at ${origin}${withBase(base, '/')}, in one file. A shorter index of the same pages is [llms.txt](${withBase(base, '/llms.txt')}).

Links between pages are root-relative and point to each page's own Markdown copy, for example \`${withBase(base, '/rooting-guides/magisk-guide.md')}\`. Resolve them against ${origin}. A \`#fragment\` names a heading of the rendered page.

## Document Directory

${directory.join('\n')}

## Document Boundaries

Each of the ${total} documents below starts with a \`<!-- document N of ${total}: URL -->\` comment and ends with \`<!-- end of document N of ${total} -->\`. After the opening comment comes the page's frontmatter between \`---\` lines, with its Markdown \`url\` and \`description\`, then its full content. A \`---\` line inside a document is part of that document, not a boundary.
`
  const body = documents.map(({ entry, markdown }, index) =>
    `${documentStart(index + 1, total, withBase(base, entry.markdown))}\n${markdown.trimEnd()}\n${documentEnd(index + 1, total)}\n`)
  return `${intro}\n${body.join('\n')}`
}

/**
 * `llms.txt` sections as `##` file lists; the plugin renders sidebar groups as
 * `###`. Also collapses the extra blank lines left around the generated TOC
 * (llms.txt is a plain link index with no code blocks).
 */
function promoteSectionHeadings(llmsTxt: string, sections: readonly LlmsSectionLike[]): string {
  const names = new Set([...sections.map((section) => section.text), 'Other'])
  return llmsTxt
    .replace(/^### (.+)$/gm, (line, name: string) => (names.has(name) ? `## ${name}` : line))
    .replace(/\n{3,}/g, '\n\n')
}

export interface FinalizeOptions {
  outDir: string
  srcDir: string
  /** VitePress source pages, as in `SiteConfig.pages`. */
  pages: readonly string[]
  base: string
  title: string
  description: string
  origin: string
  sections: readonly LlmsSectionLike[]
}

export interface FinalizeResult { copies: number; links: number; documents: number }

export async function finalizeLlmsOutputs(options: FinalizeOptions): Promise<FinalizeResult> {
  const docs = resolve(options.srcDir)
  const md = await createMarkdownRenderer(docs, markdownOptions, options.base)
  const context: LinkContext = { docs, base: options.base, published: new Set(options.pages) }

  const originals = new Map<string, string>()
  const finals = new Map<string, string>()
  let links = 0
  for (const page of options.pages.toSorted()) {
    const { markdown: url } = pageLocations(page)
    const file = join(options.outDir, url)
    const original = await readFile(file, 'utf8').catch(() => null)
    if (original === null) throw new Error(`llms outputs: ${page} has no Markdown copy at ${url}`)
    const result = rewriteMarkdownLinks(md, original, page, context)
    originals.set(url, original)
    finals.set(url, result.markdown)
    links += result.rewritten
    if (result.rewritten) await writeFile(file, result.markdown)
  }

  const fullFile = join(options.outDir, 'llms-full.txt')
  const order = splitPluginBundle(await readFile(fullFile, 'utf8'), originals)
  const expected = options.pages.filter((page) => !UNLISTED_PAGES.includes(page)).map((page) => pageLocations(page).markdown)
  const missing = expected.filter((url) => !order.includes(url))
  const unexpected = order.filter((url) => !expected.includes(url))
  if (missing.length || unexpected.length) {
    throw new Error(`llms-full.txt: missing ${missing.join(', ') || 'none'}; unexpected ${unexpected.join(', ') || 'none'}`)
  }
  const entries = new Map((await buildPageIndex(options.outDir, docs, options.pages)).map((entry) => [entry.markdown, entry]))
  const documents = order.map((url) => ({ entry: entries.get(url)!, markdown: finals.get(url)! }))
  await writeFile(fullFile, composeFullBundle({ ...options, documents }))

  const llmsFile = join(options.outDir, 'llms.txt')
  await writeFile(llmsFile, promoteSectionHeadings(await readFile(llmsFile, 'utf8'), options.sections))

  return { copies: finals.size, links, documents: documents.length }
}
