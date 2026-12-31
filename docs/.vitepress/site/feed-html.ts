/**
 * HTML helpers for the /updates feeds.
 *
 * A feed reader renders an item away from the site, so every URL inside an
 * item must be absolute, page-only markup must go, and code samples must
 * survive unchanged: a `<pre>` block that shows example markup is content, not
 * something to rewrite.
 */

/** Inline and block code, matched first so example markup is never rewritten. */
const CODE_RE = /<(pre|code)\b[\s\S]*?<\/\1>/gi
/** VitePress heading anchor links: the heading id already anchors the item. */
const ANCHOR_RE = /<a\b[^>]*\bclass="header-anchor"[^>]*>[\s\S]*?<\/a>/g
/** The page's own H1 repeats the feed item title. */
const LEADING_HEADING_RE = /^\s*<h1\b[^>]*>[\s\S]*?<\/h1>\s*/
/** Whitespace left behind by a removed anchor, at the end of a heading. */
const HEADING_TAIL_RE = /[ \t]+<\/(h[1-6])>/g
/** Attributes that only mean something inside the docs layout. */
const PAGE_ATTRIBUTES_RE = /\s(?:tabindex|data-v-[\w-]+)="[^"]*"/g
/** Attributes holding a URL. */
const URL_ATTRIBUTE_RE = /\s(href|src)="([^"]*)"/g
const SRCSET_ATTRIBUTE_RE = /\ssrcset="([^"]*)"/g
const SCHEME_RE = /^[a-z][a-z0-9+.-]*:/i

export interface FeedHtmlOptions {
  /** Absolute URL of the page the HTML came from, used to resolve relative links. */
  pageUrl: string
  /** Site origin, for example `https://awesome-android-root.xyz`. */
  origin: string
}

/**
 * Make every link and image absolute and drop page-only markup, so the item
 * renders correctly outside the site. Root-relative URLs keep the configured
 * base they already carry, relative ones resolve against the page URL, and a
 * fragment resolves against the post itself: `#installation` inside a feed
 * reader would otherwise point at the reader's own document.
 */
export function feedHtml(html: string, { pageUrl, origin }: FeedHtmlOptions): string {
  const resolve = (value: string): string => {
    if (!value) return value
    if (value.startsWith('#')) return `${pageUrl}${value}`
    if (SCHEME_RE.test(value)) return value
    try {
      return new URL(value, value.startsWith('/') ? origin : pageUrl).href
    } catch {
      return value
    }
  }

  // Code samples are set aside rather than matched in place: a placeholder
  // keeps the attribute rewrites from reaching their contents.
  const codeBlocks: string[] = []
  const masked = html
    .replace(ANCHOR_RE, '')
    .replace(HEADING_TAIL_RE, '</$1>')
    .replace(PAGE_ATTRIBUTES_RE, '')
    .replace(LEADING_HEADING_RE, '')
    .replace(CODE_RE, (block) => `\u0000${codeBlocks.push(block) - 1}\u0000`)

  const rewritten = masked
    .replace(URL_ATTRIBUTE_RE, (_match, attribute: string, value: string) => ` ${attribute}="${resolve(value)}"`)
    .replace(SRCSET_ATTRIBUTE_RE, (_match, value: string) =>
      ` srcset="${value.split(',').map((candidate) => {
        const [url = '', ...descriptor] = candidate.trim().split(/\s+/)
        return [resolve(url), ...descriptor].join(' ')
      }).join(', ')}"`)

  return rewritten.replace(/\u0000(\d+)\u0000/g, (_match, index: string) => codeBlocks[Number(index)] ?? '').trim()
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  hellip: '...',
  mdash: '-',
  ndash: '-'
}

/** Decode the entities Markdown emits in text, leaving anything unknown alone. */
function decodeEntities(text: string): string {
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
    if (entity.startsWith('#')) {
      const hexadecimal = entity[1]?.toLowerCase() === 'x'
      const code = hexadecimal ? Number.parseInt(entity.slice(2), 16) : Number(entity.slice(1))
      return Number.isInteger(code) && code > 0 ? String.fromCodePoint(code) : match
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match
  })
}

/**
 * First paragraph of a post as a plain-text summary, for posts that set no
 * `description`. Long paragraphs are cut on a word boundary.
 */
export function summary(html: string, limit = 200): string {
  const paragraph = /<p\b[^>]*>([\s\S]*?)<\/p>/i.exec(html)?.[1] ?? html
  const text = decodeEntities(paragraph.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
  if (text.length <= limit) return text
  const cut = text.slice(0, limit)
  const boundary = cut.lastIndexOf(' ')
  return `${(boundary > limit / 2 ? cut.slice(0, boundary) : cut).replace(/[,;:.]$/, '')}...`
}
