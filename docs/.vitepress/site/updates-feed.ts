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
 * Frontmatter is read first and only the posts that reach the feed are
 * rendered, so a long archive does not pay for Markdown rendering and URL
 * rewriting on every build.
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
import { compareUpdates, isDraft, isUpdatePost, toUpdatePost, updateSourceFile } from '../shared/updates.ts'
import type { UpdatePost } from '../shared/updates.ts'
import { feedHtml, summary } from './feed-html.ts'
import { SITE, SITE_NAME } from './seo.ts'
import { siteUrl } from './site-url.ts'
import type { SiteUrlScope } from './site-url.ts'

const FEED_TITLE = `${SITE_NAME} Updates`
const FEED_DESCRIPTION = 'News, new entries and site changes from the Awesome Android Root project.'
const FEED_PATH = '/updates/'
const UPDATE_GLOB = 'updates/*.md'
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

export interface FeedSiteOptions extends SiteUrlScope {
  /** Item cap, default 50. */
  limit?: number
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

/** Image MIME type from the URL path, ignoring query strings and fragments. */
const imageType = (url: string): string | undefined => {
  try {
    return IMAGE_TYPES[new URL(url).pathname.split('.').pop()?.toLowerCase() ?? '']
  } catch {
    return undefined
  }
}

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

interface SelectedPost {
  post: UpdatePost
  frontmatter: Record<string, unknown>
}

/** Published posts, newest first, capped at the feed limit. */
async function selectPosts(options: FeedSiteOptions): Promise<SelectedPost[]> {
  const entries = await createContentLoader(UPDATE_GLOB).load()
  return entries
    .filter(({ url }) => isUpdatePost(url))
    .filter(({ frontmatter }) => !isDraft(frontmatter))
    .map(({ url, frontmatter }) => ({ post: toUpdatePost(url, frontmatter), frontmatter }))
    // Same order as the page: newest first, route as the tie-break.
    .toSorted((a, b) => compareUpdates(a.post, b.post))
    .slice(0, options.limit ?? MAX_ITEMS)
}

/** Feed entries for the selected posts, with their HTML rendered by the site pipeline. */
export async function feedEntries(srcDir: string, options: FeedSiteOptions): Promise<FeedEntry[]> {
  const selected = await selectPosts(options)
  if (selected.length === 0) return []
  const rendered = await createContentLoader(UPDATE_GLOB, { render: true })
    .load(selected.map(({ post }) => join(srcDir, updateSourceFile(post.url))))
  const htmlByRoute = new Map(rendered.map(({ url, html }) => [url.replace(/\.html$/, ''), html ?? '']))

  return selected.map(({ post, frontmatter }) => {
    const link = siteUrl(post.url, options)
    const image = post.image ? siteUrl(post.image, options) : undefined
    const html = htmlByRoute.get(post.url) ?? ''
    if (!post.description) console.warn(`Updates feed: ${post.url} has no frontmatter description, using its first paragraph`)
    return {
      url: link,
      title: post.title,
      description: post.description || summary(html),
      date: new Date(post.date),
      tags: post.tags,
      html: feedHtml(html, { pageUrl: link, origin: options.origin }),
      ...(image ? { image } : {}),
      guid: guidOf(frontmatter, link)
    }
  })
}

/** Read the published posts, write the three feeds, and return the item count. */
export async function buildUpdatesFeeds(site: SiteConfig): Promise<number> {
  const options: FeedSiteOptions = {
    origin: (process.env.SITE_ORIGIN || SITE).replace(/\/$/, ''),
    base: site.site.base,
    limit: MAX_ITEMS
  }

  const posts = await feedEntries(site.srcDir, options)
  const outDir = join(site.outDir, 'updates')
  const documents = renderFeeds(posts, options)
  await mkdir(outDir, { recursive: true })
  await Promise.all(Object.values(FEED_FILES).map((file) => writeFile(join(outDir, file), documents[file])))
  return posts.length
}
