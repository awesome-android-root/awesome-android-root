import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { xml2js } from 'xml-js'
import {
  displayDay,
  filterByTag,
  isDraft,
  isUpdatePost,
  parseUpdateDate,
  sortUpdates,
  tagOptions,
  tagSlug,
  toUpdatePost,
  updateRoute,
  updateSourceFile
} from '../../docs/.vitepress/shared/updates.ts'
import {
  isDraftMarkdown,
  parseUpdateFrontmatter,
  publishedUpdateSummaries,
  unpublishedUpdateFiles
} from '../../docs/.vitepress/site/updates-source.ts'
import { feedHtml, summary } from '../../docs/.vitepress/site/feed-html.ts'
import { renderFeeds, type FeedEntry } from '../../docs/.vitepress/site/updates-feed.ts'
import { siteUrl } from '../../docs/.vitepress/site/site-url.ts'

describe('update posts', () => {
  test('maps loader URLs to clean routes without the configured base', () => {
    expect(updateRoute('/updates/2026-12-31-example.html')).toBe('/updates/2026-12-31-example')
    expect(updateRoute('/repo/updates/2026-12-31-example.html')).toBe('/updates/2026-12-31-example')
    expect(updateRoute('/repo/updates/index.html')).toBe('/updates/')
    expect(isUpdatePost('/updates/2026-12-31-example.html')).toBe(true)
    expect(isUpdatePost('/repo/updates/2026-12-31-example')).toBe(true)
    // The index page and `_` files are not posts.
    expect(isUpdatePost('/updates/index.html')).toBe(false)
    expect(isUpdatePost('/updates/_draft.html')).toBe(false)
    expect(isUpdatePost('/updates/')).toBe(false)
    // A route maps back to the source file the feed build renders.
    expect(updateSourceFile('/updates/2026-12-31-example')).toBe('updates/2026-12-31-example.md')
    expect(updateSourceFile('/repo/updates/2026-12-31-example.html')).toBe('updates/2026-12-31-example.md')
  })

  test('reads dates in UTC and formats them without a day shift', () => {
    const date = parseUpdateDate('2026-12-31', 'x.md')
    expect(date.toISOString()).toBe('2026-12-31T00:00:00.000Z')
    expect(displayDay(date)).toBe('31 December 2026')
    expect(parseUpdateDate(new Date('2026-01-02T12:00:00Z'), 'x.md').toISOString()).toBe('2026-01-02T12:00:00.000Z')
    expect(() => parseUpdateDate(undefined, 'updates/x.md')).toThrow('Update updates/x.md needs a valid date')
    expect(() => parseUpdateDate('not a date', 'updates/x.md')).toThrow('needs a valid date')
  })

  test('validates the frontmatter a post needs and normalises the rest', () => {
    const post = toUpdatePost('/updates/2026-12-31-example.html', {
      title: '  A title  ',
      description: 'A summary.',
      date: '2026-12-31',
      tags: ['Site', 7, 'Feeds']
    })
    expect(post).toEqual({
      url: '/updates/2026-12-31-example',
      title: 'A title',
      description: 'A summary.',
      date: '2026-12-31T00:00:00.000Z',
      dateLabel: '31 December 2026',
      author: 'Awesome Android Root',
      tags: ['Site', 'Feeds']
    })
    expect(toUpdatePost('/updates/x', { title: 'T', date: '2026-12-31', author: 'A', image: '/images/og.png' }))
      .toMatchObject({ author: 'A', image: '/images/og.png' })
    expect(() => toUpdatePost('/updates/x', { date: '2026-12-31' })).toThrow('Update /updates/x needs a title')
    expect(() => toUpdatePost('/updates/x', { title: 'T' })).toThrow('needs a valid date')
    expect(isDraft({ draft: true })).toBe(true)
    expect(isDraft({ draft: 'true' })).toBe(true)
    expect(isDraft({ draft: 'TRUE' })).toBe(true)
    expect(isDraft({ draft: 'yes' })).toBe(true)
    expect(isDraft({ draft: false })).toBe(false)
    expect(isDraft({ draft: 'no' })).toBe(false)
    expect(isDraft({})).toBe(false)
  })

  test('sorts newest first and slugs tags for ?tag= links', () => {
    const posts = [
      toUpdatePost('/updates/a', { title: 'A', date: '2026-01-01' }),
      toUpdatePost('/updates/b', { title: 'B', date: '2026-12-31' }),
      toUpdatePost('/updates/c', { title: 'C', date: '2026-12-31' })
    ]
    expect(sortUpdates(posts).map((post) => post.url)).toEqual(['/updates/b', '/updates/c', '/updates/a'])
    expect(tagSlug('KernelSU')).toBe('kernelsu')
    expect(tagSlug('  Play Integrity & SafetyNet ')).toBe('play-integrity-safetynet')
    const tagged = [
      toUpdatePost('/updates/a', { title: 'A', date: '2026-01-01', tags: ['Site', 'Feeds'] }),
      toUpdatePost('/updates/b', { title: 'B', date: '2026-02-01', tags: ['Feeds'] })
    ]
    expect(tagOptions(tagged)).toEqual([{ slug: 'feeds', label: 'Feeds' }, { slug: 'site', label: 'Site' }])
    expect(filterByTag(tagged, 'feeds').map((post) => post.url)).toEqual(['/updates/a', '/updates/b'])
    expect(filterByTag(tagged, 'opted-out')).toEqual([])
    expect(filterByTag(tagged, '')).toEqual(tagged)
  })
})

describe('source files', () => {
  let docs: string
  beforeAll(() => {
    docs = mkdtempSync(join(tmpdir(), 'aar-updates-'))
    const files: Record<string, string> = {
      'updates/index.md': '---\ntitle: Updates\n---\n\n# Updates\n',
      'updates/2026-12-20-older.md': '---\ntitle: Older post\ndate: 2026-12-20\n---\n\n# Older post\n',
      'updates/2026-12-31-newer.md': '---\ntitle: Newer post\ndate: 2026-12-31\n---\n\n# Newer post\n',
      'updates/2027-01-01-draft.md': '---\ntitle: Draft post\ndate: 2027-01-01\ndraft: true # not ready to publish\n---\n\n# Draft\n',
      'updates/2027-01-02-cased-draft.md': '---\ntitle: Cased draft\ndate: 2027-01-02\ndraft: True\n---\n\n# Cased draft\n',
      'updates/2027-01-03-quoted-draft.md': '---\ntitle: Quoted draft\ndate: 2027-01-03\ndraft: "true"\n---\n\n# Quoted draft\n',
      'updates/2026-12-31-commented-date.md': '---\ntitle: Commented date\ndate: 2026-12-31 # publication date\n---\n\n# Commented date\n',
      'updates/_template.md': '---\ntitle: Template\ndate: 2026-12-31\n---\n\n# Template\n',
      'updates/_wip/notes.md': '---\ntitle: Notes\ndate: 2026-12-31\n---\n\n# Notes\n',
      'faqs.md': '# FAQ\n'
    }
    for (const [file, content] of Object.entries(files)) {
      mkdirSync(dirname(join(docs, file)), { recursive: true })
      writeFileSync(join(docs, file), content)
    }
  })
  afterAll(() => rmSync(docs, { recursive: true, force: true }))

  test('keeps drafts and underscore files out of the build', () => {
    expect(unpublishedUpdateFiles(docs).toSorted()).toEqual([
      'updates/2027-01-01-draft.md',
      'updates/2027-01-02-cased-draft.md',
      'updates/2027-01-03-quoted-draft.md',
      'updates/_template.md',
      'updates/_wip/notes.md'
    ])
    // Valid YAML: an inline comment, `True` and a quoted value are all drafts.
    expect(isDraftMarkdown('---\ndraft: true # pending\n---\n')).toBe(true)
    expect(isDraftMarkdown('---\ndraft: True\n---\n')).toBe(true)
    expect(isDraftMarkdown('---\ndraft: "true"\n---\n')).toBe(true)
    expect(isDraftMarkdown('---\ntitle: A\ndraft: false\n---\n')).toBe(false)
    // A `draft:` key in the body is not frontmatter.
    expect(isDraftMarkdown('# Post\n\ndraft: true\n')).toBe(false)
    // Unparseable frontmatter is not a draft; the page build fails on it anyway.
    expect(isDraftMarkdown('---\ndraft: [unclosed\n---\n')).toBe(false)
  })

  test('lists published posts newest first, including titles from frontmatter', () => {
    expect(publishedUpdateSummaries(docs).map(({ route, title, date }) => ({ route, title, date: date.toISOString().slice(0, 10) }))).toEqual([
      // Same day: the route breaks the tie, so the order never depends on the file system.
      { route: '/updates/2026-12-31-commented-date', title: 'Commented date', date: '2026-12-31' },
      { route: '/updates/2026-12-31-newer', title: 'Newer post', date: '2026-12-31' },
      { route: '/updates/2026-12-20-older', title: 'Older post', date: '2026-12-20' }
    ])
    expect(parseUpdateFrontmatter('---\ntitle: "Quoted"\ndate: 2026-12-31 # c\n---\n')).toEqual({ title: 'Quoted', date: '2026-12-31' })
    expect(parseUpdateFrontmatter('# No frontmatter\n')).toEqual({})
  })
})

describe('feed HTML', () => {
  const options = { pageUrl: 'https://site.test/updates/2026-12-31-example', origin: 'https://site.test' }

  test('absolutises links, srcset candidates and images outside code blocks', () => {
    const html = [
      '<p><a href="../rooting-guides/">Guides</a> <a href="/faqs">FAQ</a> <a href="#top">Top</a> <a href="https://example.org/a">Out</a></p>',
      '<p><img src="/images/og.png" srcset="/images/og.png 1x, /images/og-2x.png 2x" alt=""></p>',
      '<pre><code>&lt;a href="../relative"&gt;example&lt;/a&gt;</code></pre>',
      '<p><code>href="/relative"</code></p>'
    ].join('')
    const result = feedHtml(html, options)
    expect(result).toContain('href="https://site.test/faqs"')
    expect(result).toContain('href="https://site.test/rooting-guides/"')
    // A fragment points at the post, not at the feed reader's own document.
    expect(result).toContain('href="https://site.test/updates/2026-12-31-example#top"')
    expect(result).toContain('href="https://example.org/a"')
    expect(result).toContain('src="https://site.test/images/og.png"')
    expect(result).toContain('srcset="https://site.test/images/og.png 1x, https://site.test/images/og-2x.png 2x"')
    // Code samples are content, not markup to rewrite.
    expect(result).toContain('&lt;a href="../relative"&gt;example&lt;/a&gt;')
    expect(result).toContain('<code>href="/relative"</code>')
  })

  test('keeps the base in root-relative URLs and drops page-only markup', () => {
    const html = '<h1 id="post">Post</h1>\n<h2 id="what">What<a class="header-anchor" href="#what" tabindex="-1">#</a></h2>\n<p data-v-1234a=""><a href="/repo/faqs">FAQ</a></p>'
    const result = feedHtml(html, options)
    expect(result.startsWith('<h2')).toBe(true)
    expect(result).not.toContain('header-anchor')
    expect(result).not.toContain('tabindex')
    expect(result).not.toContain('data-v-')
    expect(result).toContain('href="https://site.test/repo/faqs"')
  })

  test('summarises a post from its first paragraph', () => {
    expect(summary('<h1>T</h1><p>Short &amp; factual &lt;summary&gt;.</p><p>Second.</p>')).toBe('Short & factual <summary>.')
    const long = summary(`<p>${'word '.repeat(60)}</p>`, 50)
    expect(long.endsWith('...')).toBe(true)
    expect(long.length).toBeLessThanOrEqual(53)
  })
})

describe('feed documents', () => {
  const options = { origin: 'https://site.test', base: '/' }
  const entry = (overrides: Partial<FeedEntry>): FeedEntry => ({
    url: 'https://site.test/updates/2026-12-31-example',
    title: 'Example update',
    description: 'A summary.',
    date: new Date('2026-12-31T00:00:00Z'),
    tags: ['Site'],
    html: '<p>Body.</p>',
    guid: 'https://site.test/updates/2026-12-31-example',
    ...overrides
  })

  const parseBased = (xml: string) => xml2js(xml, { compact: true, ignoreComment: true }) as Record<string, any>

  test('keeps the configured base when building absolute URLs', () => {
    const based = { origin: 'https://site.test', base: '/repo/' }
    expect(siteUrl('/updates/', based)).toBe('https://site.test/repo/updates/')
    expect(siteUrl('/repo/updates/feed.xml', based)).toBe('https://site.test/repo/updates/feed.xml')
    expect(siteUrl('https://cdn.test/image.png', based)).toBe('https://cdn.test/image.png')
    expect(siteUrl('images/og.png', options)).toBe('https://site.test/images/og.png')
    // Every feed document resolves its links through the same resolver.
    const subpath = renderFeeds([entry({})], { ...based, base: '/repo/' })
    expect(parseBased(subpath['feed.xml']).rss.channel['atom:link']._attributes.href).toBe('https://site.test/repo/updates/feed.xml')
    // Item URLs arrive already absolute from siteUrl, so the feed keeps them as they are.
    expect(parseBased(subpath['feed.xml']).rss.channel.item.link._text).toBe('https://site.test/updates/2026-12-31-example')
    expect(JSON.parse(subpath['feed.json'] ?? '{}').home_page_url).toBe('https://site.test/repo/updates/')
  })

  /** Parsed XML as plain objects: the documents are validated, not matched as text. */
  const parse = (xml: string) => xml2js(xml, { compact: true, ignoreComment: true }) as Record<string, any>

  test('writes RSS, Atom and JSON that parse, with stable ids, dates and categories', () => {
    const feeds = renderFeeds([
      entry({}),
      entry({
        url: 'https://site.test/updates/2026-12-20-older',
        guid: 'https://site.test/updates/2026-12-20-original',
        title: 'Older update',
        date: new Date('2026-12-20T00:00:00Z'),
        tags: ['Site', 'Feeds'],
        image: 'https://site.test/images/og-2x.webp?width=1200'
      })
    ], options)

    const rss = parse(feeds['feed.xml']).rss.channel
    expect(rss['atom:link']._attributes).toEqual({
      href: 'https://site.test/updates/feed.xml',
      rel: 'self',
      type: 'application/rss+xml'
    })
    expect(rss.ttl._text).toBe('60')
    expect(rss.item.map((item: Record<string, any>) => [
      item.title._cdata,
      item.link._text,
      item.guid._text,
      item.guid._attributes.isPermaLink,
      item.pubDate._text
    ])).toEqual([
      ['Example update', 'https://site.test/updates/2026-12-31-example', 'https://site.test/updates/2026-12-31-example', 'false', 'Thu, 31 Dec 2026 00:00:00 GMT'],
      ['Older update', 'https://site.test/updates/2026-12-20-older', 'https://site.test/updates/2026-12-20-original', 'false', 'Sun, 20 Dec 2026 00:00:00 GMT']
    ])
    expect(rss.item[1].category.map((category: Record<string, any>) => category._text)).toEqual(['Site', 'Feeds'])
    // The enclosure type comes from the URL path, so a query string does not hide it.
    expect(rss.item[1].enclosure._attributes).toMatchObject({ type: 'image/webp', url: 'https://site.test/images/og-2x.webp?width=1200' })

    const atom = parse(feeds['atom.xml']).feed
    expect(atom['link'].map((link: Record<string, any>) => link._attributes)).toEqual([
      { rel: 'alternate', href: 'https://site.test/updates/' },
      { rel: 'self', href: 'https://site.test/updates/atom.xml' }
    ])
    expect(atom.entry.map((item: Record<string, any>) => [
      item.id._text,
      item.title._cdata,
      item.published._text,
      item.updated._text
    ])).toEqual([
      ['https://site.test/updates/2026-12-31-example', 'Example update', '2026-12-31T00:00:00.000Z', '2026-12-31T00:00:00.000Z'],
      ['https://site.test/updates/2026-12-20-original', 'Older update', '2026-12-20T00:00:00.000Z', '2026-12-20T00:00:00.000Z']
    ])
    // compact mode collapses a single child into an object, so normalise before mapping.
    const categories = (item: Record<string, any>) =>
      (Array.isArray(item.category) ? item.category : [item.category]).map((category: Record<string, any>) => category._attributes)
    expect(atom.entry.map(categories))
      .toEqual([
        [{ label: 'Site', term: 'Site' }],
        [{ label: 'Site', term: 'Site' }, { label: 'Feeds', term: 'Feeds' }]
      ])

    const json = JSON.parse(feeds['feed.json'] ?? '{}') as { items: { id: string; date_published?: string; tags?: string[]; image?: string }[] }
    expect(json.items.map((item) => item.id)).toEqual([
      'https://site.test/updates/2026-12-31-example',
      'https://site.test/updates/2026-12-20-original'
    ])
    expect(json.items[0]?.date_published).toBe('2026-12-31T00:00:00.000Z')
    expect(json.items[1]?.tags).toEqual(['Site', 'Feeds'])
    expect(json.items[1]?.image).toBe('https://site.test/images/og-2x.webp?width=1200')
  })
})
