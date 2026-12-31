import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { HeadConfig, TransformContext, UserConfig } from 'vitepress'
import { firstPublishedDate } from './git-dates.ts'
import { siteUrl } from './site-url.ts'

/** Site identity. */
export const SITE = 'https://awesome-android-root.xyz'
export const SITE_NAME = 'Awesome Android Root'
/** Configured base path, always ending in a slash. */
const BASE_PATH = process.env.SITE_BASE || '/'
const TWITTER_SITE = '@awsm_and_root'
const DEFAULT_OG_IMAGE = '/images/og.png'

export const FOLDER_LABELS: Record<string, string> = {
  'rooting-guides': 'Rooting Guides',
  'apps-and-modules': 'Apps & Modules',
  'general-guides': 'Tutorials',
  updates: 'Updates'
}

/**
 * Absolute, base-aware URL for a site-relative image path, keeping absolute
 * URLs as they are. The explicit `base` lets a test cover a subpath build
 * without the environment of the running test process.
 */
export const socialImage = (path: string, base: string = BASE_PATH): string => siteUrl(path, { origin: SITE, base })

const ORGANIZATION_ID = `${SITE}/#organization`
const WEBSITE_ID = `${SITE}/#website`
const reference = (id: string) => ({ '@id': id })

/** A structured-data node: a JSON-LD object with a stable identity. */
export type SchemaNode = { '@type': string; '@id': string; [key: string]: unknown }

const ORGANIZATION_NODE: SchemaNode = {
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: SITE_NAME,
  description: 'A community-curated resource for Android rooting guides, troubleshooting, and root apps and modules.',
  url: `${SITE}/`,
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'general support',
      url: 'https://github.com/awesome-android-root/awesome-android-root/issues/new'
    },
    {
      '@type': 'ContactPoint',
      contactType: 'security reports',
      email: 'security@awesome-android-root.xyz',
      url: 'https://github.com/awesome-android-root/awesome-android-root/security/advisories/new'
    }
  ],
  logo: { '@type': 'ImageObject', url: `${SITE}/images/logo.png`, width: 330, height: 330 },
  sameAs: ['https://github.com/awesome-android-root', 'https://x.com/awsm_and_root']
}

const WEBSITE_NODE: SchemaNode = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: SITE_NAME,
  url: `${SITE}/`,
  inLanguage: 'en-US',
  publisher: reference(ORGANIZATION_ID)
}

export function routeFromRelativePath(relativePath = 'index.md'): string {
  return relativePath === 'index.md'
    ? '/'
    : `/${relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')}`
}

const titleCase = (value: string): string =>
  value.split('-').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')

/** Segment view of a route: `['apps-and-modules', 'system']`. */
const routeSegments = (route: string): string[] => route.split('/').filter(Boolean)

/** CollectionPage for category hubs, WebPage for every other page. */
const isCollection = (route: string): boolean => {
  const [first, ...rest] = routeSegments(route)
  return first === 'apps-and-modules' || (rest.length === 0 && first !== undefined && Object.hasOwn(FOLDER_LABELS, first))
}

/** Pages whose content is an article and therefore need an Article schema item. */
const ARTICLE_SECTIONS = new Set(['rooting-guides', 'general-guides', 'apps-and-modules', 'updates'])
const ARTICLE_ROUTES = new Set(['/non-root-alternatives', '/resources', '/contributing', '/troubleshooting'])
const isArticle = (route: string): boolean => {
  const [section, ...rest] = routeSegments(route)
  // The /updates index is a CollectionPage of posts, not an article itself.
  if (section === 'updates' && rest.length === 0) return false
  return ARTICLE_SECTIONS.has(section ?? '') || ARTICLE_ROUTES.has(route)
}

/** Published routes that must not be indexed, listed or advertised:
 * /count (maintainer build output) and /archived/down (graveyard for
 * entries whose upstream repositories are gone). */
const UNLISTED_ROUTES = new Set(['/count', '/archived/down'])

/** Read a page's raw markdown so structured data can be derived from it at build time. */
const markdownCache = new Map<string, string>()
function readMarkdown(relativePath: string): string {
  let markdown = markdownCache.get(relativePath)
  if (markdown === undefined) {
    try {
      markdown = readFileSync(fileURLToPath(new URL(`../../${relativePath}`, import.meta.url)), 'utf-8')
    } catch {
      markdown = ''
    }
    markdownCache.set(relativePath, markdown)
  }
  return markdown
}

const FENCE_RE = /^\s*```/
const THEMATIC_BREAK_RE = /^\s*\|?[\s:|-]*-{3,}[\s:|-]*\|?\s*$/
const TABLE_ROW_RE = /^\s*\|.*\|\s*$/
const QUESTION_RE = /^(how|what|why|when|where|which|who|can|is|are|does|do|will|should|if)\b.*\?\s*$/i

/** Drop fenced code blocks; their example headings are not FAQ content. */
function withoutFences(markdown: string): string {
  let inFence = false
  return markdown.split('\n').filter((line) => {
    if (FENCE_RE.test(line)) {
      inFence = !inFence
      return ''
    }
    return !inFence
  }).join('\n')
}

/** Plain text of a Markdown answer. */
function plainAnswer(markdown: string): string {
  return markdown
    .split('\n')
    .filter((line) => !THEMATIC_BREAK_RE.test(line))
    .map((line) => TABLE_ROW_RE.test(line)
      ? line.trim().slice(1, -1).split('|').map((cell) => cell.trim()).filter(Boolean).join(' ')
      : line)
    .join('\n')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/^\s*[-*]\s+/gm, '')
    .replace(/[`*_>#]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** FAQPage mainEntity from question headings and their answer paragraphs. */
export function faqFromMarkdown(markdown: string) {
  if (!markdown) return []
  const body = withoutFences(markdown.replace(/^---[\s\S]*?\n---\n/, ''))
  const headings = [...body.matchAll(/^(#{2,4})\s+(.+?)\s*$/gm)]
  return headings.flatMap((heading, index) => {
    const question = (heading[2] ?? '').trim()
    if (!QUESTION_RE.test(question)) return []
    const start = (heading.index ?? 0) + heading[0].length
    const answer = plainAnswer(body.slice(start, headings[index + 1]?.index ?? body.length))
    return answer.length >= 40
      ? [{ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } }]
      : []
  })
}

export const sitemap: NonNullable<UserConfig['sitemap']> = {
  hostname: SITE,
  transformItems(items) {
    // 404 is not a page, and /count plus /archived/down are unlisted.
    return items.filter((item) => !/^\/?(404|count|archived\/down)(\.html)?$/.test(item.url))
  }
}

/** Canonical, social and JSON-LD tags generated for every page. */
export function transformHead({ pageData }: TransformContext): HeadConfig[] {
  const relativePath = pageData.relativePath || 'index.md'
  const route = routeFromRelativePath(relativePath)
  const pageUrl = `${SITE}${route}`
  const segments = routeSegments(route)

  const title = pageData.title || pageData.frontmatter?.title || SITE_NAME
  const description = pageData.description || pageData.frontmatter?.description || ''
  const socialTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`
  const dateModified = pageData.lastUpdated ? new Date(pageData.lastUpdated).toISOString() : undefined

  const article = isArticle(route)
  const published = article
    ? pageData.frontmatter?.date ? new Date(pageData.frontmatter.date) : firstPublishedDate(relativePath)
    : null
  // Omit rather than invent a date when git history is unavailable.
  const datePublished = published && !Number.isNaN(published.getTime()) ? published.toISOString() : undefined

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
    ...segments.map((segment, index) => ({
      '@type': 'ListItem',
      position: index + 2,
      name: index === segments.length - 1 ? title : FOLDER_LABELS[segment] ?? titleCase(segment),
      item: `${SITE}/${segments.slice(0, index + 1).join('/')}`
    }))
  ]

  const frontmatterHead: HeadConfig[] = pageData.frontmatter?.head ?? []
  const frontmatterTagKeys = new Set<string>()
  for (const entry of frontmatterHead) {
    if (!Array.isArray(entry)) continue
    const [tag, attrs] = entry
    if (!attrs) continue
    if (tag === 'meta' && attrs.property) frontmatterTagKeys.add(attrs.property)
    else if (tag === 'meta' && attrs.name) frontmatterTagKeys.add(attrs.name)
    else if (tag === 'link' && attrs.rel === 'canonical') frontmatterTagKeys.add('link:canonical')
  }

  // An update can carry its own image, used for social cards and the Article node.
  // It goes through the same base-aware resolver as the feed enclosures.
  const postImage = segments[0] === 'updates' && typeof pageData.frontmatter?.image === 'string'
    ? socialImage(pageData.frontmatter.image)
    : undefined
  const ogImage = postImage ?? socialImage(DEFAULT_OG_IMAGE)
  const articleImage = frontmatterHead.find(
    (entry) => Array.isArray(entry) && entry[0] === 'meta' && entry[1]?.property === 'og:image'
  )?.[1]?.content ?? ogImage

  const graph: SchemaNode[] = [ORGANIZATION_NODE, WEBSITE_NODE]
  if (route !== '/') {
    graph.push({
      ...(isCollection(route) ? { '@type': 'CollectionPage' } : { '@type': 'WebPage' }),
      '@id': `${pageUrl}#webpage`,
      name: title,
      headline: title,
      description,
      url: pageUrl,
      inLanguage: 'en-US',
      isPartOf: reference(WEBSITE_ID),
      author: reference(ORGANIZATION_ID),
      publisher: reference(ORGANIZATION_ID),
      ...(dateModified ? { dateModified } : {})
    })
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: breadcrumbItems
    })
    if (article) {
      graph.push({
        '@type': 'Article',
        '@id': `${pageUrl}#article`,
        headline: title,
        name: title,
        description,
        url: pageUrl,
        mainEntityOfPage: reference(`${pageUrl}#webpage`),
        inLanguage: 'en-US',
        isPartOf: reference(WEBSITE_ID),
        author: reference(ORGANIZATION_ID),
        publisher: reference(ORGANIZATION_ID),
        image: articleImage,
        ...(datePublished ? { datePublished } : {}),
        ...((dateModified ?? datePublished) ? { dateModified: dateModified ?? datePublished } : {})
      })
    }
    if (route === '/faqs') {
      const mainEntity = faqFromMarkdown(readMarkdown(relativePath))
      if (mainEntity.length) {
        graph.push({
          '@type': 'FAQPage',
          '@id': `${pageUrl}#faq`,
          name: title,
          description,
          url: pageUrl,
          inLanguage: 'en-US',
          isPartOf: reference(WEBSITE_ID),
          mainEntity
        })
      }
    }
  }

  const tags: HeadConfig[] = []
  // Unlisted routes stay published but are kept out of search engines.
  // mergeHead replaces the global robots meta because both share name="robots".
  if (UNLISTED_ROUTES.has(route)) tags.push(['meta', { name: 'robots', content: 'noindex, follow' }])
  if (pageData.lastUpdated) {
    tags.push(['meta', { property: 'article:modified_time', content: new Date(pageData.lastUpdated).toISOString() }])
  }
  if (article && datePublished) {
    tags.push(['meta', { property: 'article:published_time', content: datePublished }])
  }

  const socialTags: [string, Record<string, string>, string][] = [
    ['link', { rel: 'canonical', href: pageUrl }, 'link:canonical'],
    ['meta', { property: 'og:type', content: route === '/' ? 'website' : 'article' }, 'og:type'],
    ['meta', { property: 'og:site_name', content: SITE_NAME }, 'og:site_name'],
    ['meta', { property: 'og:locale', content: 'en_US' }, 'og:locale'],
    ['meta', { property: 'og:title', content: socialTitle }, 'og:title'],
    ['meta', { property: 'og:description', content: description }, 'og:description'],
    ['meta', { property: 'og:url', content: pageUrl }, 'og:url'],
    ['meta', { property: 'og:image', content: ogImage }, 'og:image'],
    ['meta', { property: 'og:image:alt', content: socialTitle }, 'og:image:alt'],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }, 'twitter:card'],
    ['meta', { name: 'twitter:title', content: socialTitle }, 'twitter:title'],
    ['meta', { name: 'twitter:description', content: description }, 'twitter:description'],
    ['meta', { name: 'twitter:image', content: ogImage }, 'twitter:image'],
    ['meta', { name: 'twitter:site', content: TWITTER_SITE }, 'twitter:site']
  ]
  for (const [tagName, attrs, key] of socialTags) {
    if (!frontmatterTagKeys.has(key)) tags.push([tagName, attrs])
  }

  tags.push([
    'script',
    { type: 'application/ld+json' },
    JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
  ])
  return tags
}

export const head: HeadConfig[] = [
  // Favicons and touch icons
  ['link', { rel: 'icon', type: 'image/png', href: '/favicon-96x96.png', sizes: '96x96' }],
  ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
  ['link', { rel: 'shortcut icon', href: '/favicon.ico' }],
  ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: '/images/apple-touch-icon.png' }],

  ['meta', { media: '(prefers-color-scheme: light)', name: 'theme-color', content: '#fafafa' }],
  ['meta', { media: '(prefers-color-scheme: dark)', name: 'theme-color', content: '#0b0b0c' }],
  ['meta', { name: 'color-scheme', content: 'light dark' }],
  ['meta', { name: 'viewport', content: 'width=device-width, initial-scale=1.0, viewport-fit=cover' }],
  ['meta', { name: 'apple-mobile-web-app-title', content: 'AAR' }],
  ['meta', { name: 'application-name', content: 'Awesome Android Root' }],
  ['meta', { name: 'mobile-web-app-capable', content: 'yes' }],
  ['meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' }],

  // Sitemap and robots.txt
  ['link', { rel: 'robots', type: 'text/plain', href: '/robots.txt' }],
  ['link', { rel: 'sitemap', type: 'application/xml', href: '/sitemap.xml' }],

  // Updates feeds: RSS autodiscovery for readers, plus Atom and JSON Feed.
  ['link', { rel: 'alternate', type: 'application/rss+xml', title: `${SITE_NAME} Updates`, href: `${BASE_PATH}updates/feed.xml` }],
  ['link', { rel: 'alternate', type: 'application/atom+xml', title: `${SITE_NAME} Updates (Atom)`, href: `${BASE_PATH}updates/atom.xml` }],
  ['link', { rel: 'alternate', type: 'application/feed+json', title: `${SITE_NAME} Updates (JSON Feed)`, href: `${BASE_PATH}updates/feed.json` }],

  // Web manifest
  ['link', { rel: 'manifest', href: '/manifest.json' }],

  // --- SEO meta tags ---
  // Titles, descriptions, canonicals and social tags are generated centrally
  // in transformHead, so only page-level directives live here.
  ['meta', { name: 'robots', content: 'index, follow, max-image-preview:large' }],

  // --- Verification tags ---
  ['meta', { name: 'google-site-verification', content: 'LZTsUH49HHfaPFDezfkN4dE0JmLUbOrY3NJKLr1ZPrE' }]
]
