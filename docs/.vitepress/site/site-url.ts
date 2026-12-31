/**
 * Base-aware absolute site URLs.
 *
 * The feeds, the social metadata and the structured data all have to agree on
 * the URL of an image or a page, including a subpath deployment built with
 * `SITE_BASE`. They share this one resolver so a `/repo/` build cannot point
 * an enclosure at `/repo/images/…` while `og:image` points at `/images/…`.
 */

export interface SiteUrlScope {
  /** Site origin without a trailing slash, for example `https://awesome-android-root.xyz`. */
  origin: string
  /** Configured base path, always ending in a slash. */
  base: string
}

/**
 * Absolute URL for a site path. A path that already carries the base keeps it
 * once, and an already absolute (or protocol-relative) URL is returned as an
 * absolute URL with the site's protocol.
 */
export function siteUrl(path: string, { origin, base }: SiteUrlScope): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(path) || path.startsWith('//')) return new URL(path, origin).href
  const rooted = path.startsWith('/') ? path : `/${path}`
  const prefixed = base !== '/' && !rooted.startsWith(base) ? `${base.replace(/\/$/, '')}${rooted}` : rooted
  return `${origin}${prefixed}`
}
