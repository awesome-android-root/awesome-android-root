import type MarkdownIt from 'markdown-it'
import type Token from 'markdown-it/lib/token.mjs'
import type { Store } from '../shared/entries.ts'

/**
 * Turn F-Droid, IzzyOnDroid and Google Play badge links into <StoreLink> Vue
 * components, and standalone pipe separators into styled spans.
 *
 * The whole link sequence is replaced by one HTML token in a core rule, so the
 * renderer needs no reverse lookups and the link text never leaks through.
 */

const STORES: readonly [RegExp, Store][] = [
  [/^(?:www\.)?f-droid\.org$/, 'fdroid'],
  [/^(?:www\.)?izzyondroid\.org$|^(?:apt|android)\.izzysoft\.de$/, 'izzy'],
  [/^play\.google\.com$/, 'playstore']
]
const BADGE_ICON: Readonly<Record<Store, string>> = { fdroid: '🌱', izzy: '🌱', playstore: '▶' }
const escapeAttr = (value: string): string => value.replace(/"/g, '&quot;')

/** Store of a link target, or undefined for every other host. */
function storeFor(href: string): Store | undefined {
  try {
    const host = new URL(href).hostname.toLowerCase()
    return STORES.find(([pattern]) => pattern.test(host))?.[1]
  } catch {
    return undefined
  }
}

/** Replace the link starting at `index` when it is a store badge. */
function replaceBadge(tokens: Token[], index: number, create: (html: string) => Token): boolean {
  const open = tokens[index]
  if (!open || open.type !== 'link_open') return false
  const href = open.attrGet('href')
  const store = href ? storeFor(href) : undefined
  if (!href || !store) return false

  let label = ''
  let end = index + 1
  for (; end < tokens.length; end++) {
    const token = tokens[end]
    if (!token || token.type === 'link_close') break
    if (token.type === 'text' || token.type === 'code_inline') label += token.content
  }
  if (tokens[end]?.type !== 'link_close' || !label.trim().startsWith(BADGE_ICON[store])) return false

  tokens.splice(index, end - index + 1, create(`<StoreLink store="${store}" href="${escapeAttr(href)}"></StoreLink>`))
  return true
}

export function storeLinkPlugin(md: MarkdownIt): void {
  md.core.ruler.push('store-links', (state) => {
    for (const token of state.tokens) {
      if (token.type !== 'inline' || !token.children) continue
      const children = token.children
      const html = (content: string) => {
        const replacement = new state.Token('html_inline', '', 0)
        replacement.content = content
        return replacement
      }
      for (let index = 0; index < children.length; index++) {
        const child = children[index]
        if (!child) continue
        // Wrap standalone pipe separators with a styled span.
        if (child.type === 'text' && child.content.trim() === '|') {
          children[index] = html('<span class="store-separator">|</span>')
        } else replaceBadge(children, index, html)
      }
    }
  })
}
