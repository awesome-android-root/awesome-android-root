/**
 * Contracts for the /updates section, shared by the index page data loader,
 * the homepage component and the feed generator: the post shape, frontmatter
 * validation and date and tag formatting.
 *
 * Pure functions only, with no `node:fs` import, because the browser bundle
 * imports this module. Helpers that read `docs/updates/` from disk live in
 * ../site/updates-source.ts.
 */

export const UPDATES_DIR = 'updates'
export const DEFAULT_UPDATE_AUTHOR = 'Awesome Android Root'

export interface UpdatePost {
  /** Clean route without the site base, for example `/updates/2026-12-31-example`. */
  url: string
  title: string
  description: string
  /** ISO date-time, UTC. */
  date: string
  /** Human date, for example `31 December 2026`. */
  dateLabel: string
  author: string
  tags: string[]
  /** Site-relative or absolute image URL, when the post sets `image`. */
  image?: string
}

/**
 * `draft: true` keeps a post out of the build and the feeds. A quoted
 * `"true"` counts too, so a post cannot publish by quoting the value.
 */
export const isDraft = (frontmatter: Record<string, unknown>): boolean => {
  const draft = frontmatter.draft
  return draft === true || (typeof draft === 'string' && /^(?:true|yes)$/i.test(draft.trim()))
}

/**
 * Loader URL as a clean site route without any configured base:
 * `/repo/updates/2026-12-31-example.html` -> `/updates/2026-12-31-example`.
 * The `/updates/` segment is the marker, so the same file works for any base.
 */
export function updateRoute(url: string): string {
  const clean = url.replace(/\.html$/, '').replace(/\/index$/, '/')
  const marker = clean.lastIndexOf(`/${UPDATES_DIR}/`)
  return marker < 0 ? clean : clean.slice(marker)
}

/**
 * Source file a route came from, for example `/updates/2026-12-31-example` to
 * `updates/2026-12-31-example.md`. The feed build resolves routes back to files
 * so it can render only the posts it publishes.
 */
export const updateSourceFile = (route: string): string => `${updateRoute(route).replace(/^\/+|\/+$/g, '')}.md`

/** True for a post route: the index page and files starting with `_` are not posts. */
export function isUpdatePost(url: string): boolean {
  const [, ...rest] = updateRoute(url).split('/').filter(Boolean)
  return rest.length > 0 && !rest.some((part) => part.startsWith('_'))
}

/** Frontmatter `date` as a Date; YAML may hand it over as a Date or a string. */
export function parseUpdateDate(value: unknown, label: string): Date {
  const date = value instanceof Date ? value : typeof value === 'string' ? new Date(value) : null
  if (!date || Number.isNaN(date.getTime())) {
    throw new Error(`Update ${label} needs a valid date in its frontmatter, for example date: 2026-12-31`)
  }
  return date
}

/** `31 December 2026`. */
export const displayDay = (date: Date): string =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date)

/** Tag slug used in `?tag=` links, for example "KernelSU" -> "kernelsu". */
export const tagSlug = (tag: string): string =>
  tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && item.trim() !== '') : []

/**
 * Validated post for the index, the homepage and the feeds. A missing title or
 * date fails the build with the route that needs fixing, instead of emitting an
 * item with a broken link or an invalid feed date.
 */
export function toUpdatePost(url: string, frontmatter: Record<string, unknown>): UpdatePost {
  const route = updateRoute(url)
  const title = typeof frontmatter.title === 'string' ? frontmatter.title.trim() : ''
  if (!title) throw new Error(`Update ${route} needs a title in its frontmatter`)
  const date = parseUpdateDate(frontmatter.date, route)
  const image = typeof frontmatter.image === 'string' ? frontmatter.image.trim() : ''
  const author = typeof frontmatter.author === 'string' ? frontmatter.author.trim() : ''
  return {
    url: route,
    title,
    description: typeof frontmatter.description === 'string' ? frontmatter.description.trim() : '',
    date: date.toISOString(),
    dateLabel: displayDay(date),
    author: author || DEFAULT_UPDATE_AUTHOR,
    tags: strings(frontmatter.tags),
    ...(image ? { image } : {})
  }
}

/** Tag filter labels, one per slug and sorted, for the /updates filter buttons. */
export function tagOptions(posts: readonly UpdatePost[]): { slug: string; label: string }[] {
  const labels = new Map<string, string>()
  for (const post of posts) {
    for (const tag of post.tags) {
      const slug = tagSlug(tag)
      if (slug && !labels.has(slug)) labels.set(slug, tag)
    }
  }
  return [...labels].map(([slug, label]) => ({ slug, label })).toSorted((a, b) => a.label.localeCompare(b.label))
}

/** Posts carrying a tag slug; an empty slug lists every post. */
export const filterByTag = (posts: readonly UpdatePost[], slug: string): UpdatePost[] =>
  slug ? posts.filter((post) => post.tags.some((tag) => tagSlug(tag) === slug)) : [...posts]

/** Newest first, with the route as a stable tie-break so builds are deterministic. */
export const compareUpdates = (a: UpdatePost, b: UpdatePost): number =>
  b.date.localeCompare(a.date) || a.url.localeCompare(b.url)

/** Sorted copy of a post list, using the order the page and the feeds share. */
export const sortUpdates = (posts: UpdatePost[]): UpdatePost[] => posts.toSorted(compareUpdates)
