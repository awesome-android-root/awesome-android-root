/**
 * Writes the /updates feeds at the end of `vitepress build`:
 *
 *   /updates/feed.xml   RSS 2.0, the subscription URL
 *   /updates/atom.xml   Atom 1.0
 *   /updates/feed.json  JSON Feed 1.0
 *
 * Items carry the HTML the site's own Markdown pipeline renders, so clean
 * URLs, custom anchors and the configured base are already correct. Drafts and
 * `_` files never reach this module: `srcExclude` removes them from the build
 * (see ../shared/updates.ts and ./updates-source.ts).
 *
 * `feed` writes all three documents from one item list and takes care of
 * escaping, dates and the Atom and JSON variants. Adding a post needs no
 * change here.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Feed } from 'feed'
import { createContentLoader } from 'vitepress'
import type { SiteConfig } from 'vitepress'
import { isDraft, isUpdatePost, toUpdatePost } from '../shared/updates.ts'
import { feedHtml, summary } from './feed-html.ts'
import { SITE, SITE_NAME } from './seo.ts'

const FEED_TITLE = `${SITE_NAME} Updates`
const FEED_DESCRIPTION = 'News, new entries and site changes from the Awesome Android Root project.'
const FEED_PATH = '/updates/'
const FEED_FILES = { rss: 'feed.xml', atom: 'atom.xml', json: 'feed.json' } as const
const MAX_ITEMS = 50

/** File name to document, for example `feed.xml` to its RSS 2.0 XML. */
export type FeedDocuments = Record<(typeof FEED_FILES)[keyof typeof FEED_FILES], string>

/** One post, ready for the feed writers. */
export interface FeedEntry {
  /** Absolute URL of the post. */
  url: string
  title: string
  description: string
  /** Publication date, UTC. */
  date: Date
  tags: string[]
  /** Post HTML with absolute URLs and without page-only markup. */
  html: string
  image?: string
  /** Stable item id: the post URL, or frontmatter `guid` for a renamed post. */
  guid: string
}

export interface FeedSiteOptions {
  /** Site origin without a trailing slash, for example `https://awesome-android-root.xyz`. */
  origin: string
  /** Configured base path, always ending in a slash. */
  base: string
  /** Item cap, default 50. */
  limit?: number
}

/** Absolute URL for a site path, keeping an already absolute URL as it is. */
export function siteUrl(path: string, { origin, base }: FeedSiteOptions): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(path) || path.startsWith('//')) return new URL(path, origin).href
  const rooted = path.startsWith('/') ? path : `/${path}`
  const prefixed = base !== '/' && !rooted.startsWith(base) ? `${base.replace(/\/$/, '')}${rooted}` : rooted
  return `${origin}${prefixed}`
}

const IMAGE_TYPES: Record<string, string> = {
  avif: 'image/avif',
  gif: 'image/gif',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  png: 'image/png',
  svg: 'image/svg+xml',
  webp: 'image/webp'
}

const imageType = (url: string): string | undefined => IMAGE_TYPES[url.split('.').pop()?.toLowerCase() ?? '']

/** Stable feed id. A renamed post keeps its old id through frontmatter `guid`. */
function guidOf(frontmatter: Record<string, unknown>, url: string): string {
  const guid = typeof frontmatter.guid === 'string' ? frontmatter.guid.trim() : ''
  if (!guid) return url
  // The writers call `new URL`, which fails with an opaque error on a bare word.
  if (!/^https?:\/\/\S+$/i.test(guid)) {
    throw new Error(`Update ${url} has a guid that is not an absolute http(s) URL: ${guid}`)
  }
  return guid
}

/** The three feed documents for a list of posts, newest first. */
export function renderFeeds(entries: FeedEntry[], options: FeedSiteOptions): FeedDocuments {
  const feedRoot = siteUrl(FEED_PATH, options)
  const feed = new Feed({
    title: FEED_TITLE,
    description: FEED_DESCRIPTION,
    id: feedRoot,
    link: feedRoot,
    language: 'en',
    image: siteUrl('/images/og.png', options),
    favicon: siteUrl('/favicon.ico', options),
    copyright: `Copyright © ${new Date().getUTCFullYear()} Awesome Android Root Project`,
    ttl: 60,
    feedLinks: {
      rss: siteUrl(`${FEED_PATH}${FEED_FILES.rss}`, options),
      atom: siteUrl(`${FEED_PATH}${FEED_FILES.atom}`, options),
      json: siteUrl(`${FEED_PATH}${FEED_FILES.json}`, options)
    },
    author: { name: SITE_NAME, link: siteUrl('/', options) },
    updated: entries[0]?.date ?? new Date()
  })

  for (const entry of entries) {
    const type = entry.image ? imageType(entry.image) : undefined
    feed.addItem({
      title: entry.title,
      id: entry.guid,
      guid: entry.guid,
      link: entry.url,
      date: entry.date,
      // JSON Feed 1.0 and Atom both distinguish the first publication date.
      published: entry.date,
      description: entry.description,
      content: entry.html,
      // No item author: RSS 2.0 requires an email address in <author>, so the
      // feed names the project as its author and the post page keeps the byline.
      // Atom requires a `term` on every category, RSS only reads the name.
      category: entry.tags.map((name) => ({ name, term: name })),
      ...(entry.image ? { image: type ? { url: entry.image, type } : entry.image } : {})
    })
  }

  return {
    [FEED_FILES.rss]: feed.rss2(),
    [FEED_FILES.atom]: feed.atom1(),
    [FEED_FILES.json]: feed.json1()
  }
}

/** Read the published posts, write the three feeds, and return the item count. */
export async function buildUpdatesFeeds(site: SiteConfig): Promise<number> {
  const options: FeedSiteOptions = {
    origin: (process.env.SITE_ORIGIN || SITE).replace(/\/$/, ''),
    base: site.site.base,
    limit: MAX_ITEMS
  }

  const posts = (await createContentLoader('updates/*.md', { render: true }).load())
    .filter(({ url }) => isUpdatePost(url))
    .filter(({ frontmatter }) => !isDraft(frontmatter))
    .map(({ url, frontmatter, html }): FeedEntry => {
      const post = toUpdatePost(url, frontmatter)
      const link = siteUrl(post.url, options)
      const image = post.image ? siteUrl(post.image, options) : undefined
      const description = post.description || summary(html ?? '')
      if (!post.description) console.warn(`Updates feed: ${post.url} has no frontmatter description, using its first paragraph`)
      return {
        url: link,
        title: post.title,
        description,
        date: new Date(post.date),
        tags: post.tags,
        html: feedHtml(html ?? '', { pageUrl: link, origin: options.origin }),
        ...(image ? { image } : {}),
        guid: guidOf(frontmatter, link)
      }
    })
    .toSorted((a, b) => b.date.getTime() - a.date.getTime() || a.url.localeCompare(b.url))
    .slice(0, options.limit ?? MAX_ITEMS)

  const outDir = join(site.outDir, 'updates')
  const documents = renderFeeds(posts, options)
  await mkdir(outDir, { recursive: true })
  await Promise.all(Object.values(FEED_FILES).map((file) => writeFile(join(outDir, file), documents[file])))
  return posts.length
}
