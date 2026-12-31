import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import {
  displayDay,
  isDraft,
  isUpdatePost,
  parseUpdateDate,
  sortUpdates,
  tagSlug,
  toUpdatePost,
  updateRoute
} from '../../docs/.vitepress/shared/updates.ts'
import { isDraftMarkdown, publishedUpdateSummaries, unpublishedUpdateFiles } from '../../docs/.vitepress/site/updates-source.ts'
import { feedHtml, summary } from '../../docs/.vitepress/site/feed-html.ts'
import { renderFeeds, siteUrl, type FeedEntry } from '../../docs/.vitepress/site/updates-feed.ts'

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
    expect(new Set([true, false].map((draft) => isDraft({ draft })))).toEqual(new Set([true, false]))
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
      'updates/2027-01-01-draft.md': '---\ntitle: Draft post\ndate: 2027-01-01\ndraft: true\n---\n\n# Draft\n',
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
      'updates/_template.md',
      'updates/_wip/notes.md'
    ])
    expect(isDraftMarkdown('---\ndraft: true\n---\n')).toBe(true)
    expect(isDraftMarkdown('---\ntitle: A\ndraft: false\n---\n')).toBe(false)
    // A `draft:` key in the body is not frontmatter.
    expect(isDraftMarkdown('# Post\n\ndraft: true\n')).toBe(false)
  })

  test('lists published posts newest first, including titles from frontmatter', () => {
    expect(publishedUpdateSummaries(docs).map(({ route, title }) => ({ route, title }))).toEqual([
      { route: '/updates/2026-12-31-newer', title: 'Newer post' },
      { route: '/updates/2026-12-20-older', title: 'Older post' }
    ])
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
    expect(result).toContain('href="#top"')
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

  test('keeps the configured base when building absolute URLs', () => {
    const based = { origin: 'https://site.test', base: '/repo/' }
    expect(siteUrl('/updates/', based)).toBe('https://site.test/repo/updates/')
    expect(siteUrl('/repo/updates/feed.xml', based)).toBe('https://site.test/repo/updates/feed.xml')
    expect(siteUrl('https://cdn.test/image.png', based)).toBe('https://cdn.test/image.png')
    expect(siteUrl('images/og.png', options)).toBe('https://site.test/images/og.png')
  })

  test('writes RSS, Atom and JSON with stable ids, dates and categories', () => {
    const feeds = renderFeeds([
      entry({}),
      entry({
        url: 'https://site.test/updates/2026-12-20-older',
        guid: 'https://site.test/updates/2026-12-20-original',
        title: 'Older update',
        date: new Date('2026-12-20T00:00:00Z'),
        tags: ['Site', 'Feeds'],
        image: 'https://site.test/images/og.png'
      })
    ], options)

    const rss = feeds['feed.xml'] ?? ''
    expect(rss).toContain('<atom:link href="https://site.test/updates/feed.xml" rel="self" type="application/rss+xml"/>')
    expect(rss).toContain('<link>https://site.test/updates/2026-12-31-example</link>')
    expect(rss).toContain('<guid isPermaLink="false">https://site.test/updates/2026-12-20-original</guid>')
    expect(rss).toContain('<category>Feeds</category>')
    expect(rss.indexOf('2026-12-31-example')).toBeLessThan(rss.indexOf('2026-12-20-original'))

    const atom = feeds['atom.xml'] ?? ''
    expect(atom).toContain('<category label="Feeds" term="Feeds"/>')
    expect(atom).toContain('<published>2026-12-31T00:00:00.000Z</published>')

    const json = JSON.parse(feeds['feed.json'] ?? '{}') as { items: { id: string; date_published?: string; tags?: string[] }[] }
    expect(json.items.map((item) => item.id)).toEqual([
      'https://site.test/updates/2026-12-31-example',
      'https://site.test/updates/2026-12-20-original'
    ])
    expect(json.items[0]?.date_published).toBe('2026-12-31T00:00:00.000Z')
    expect(json.items[1]?.tags).toEqual(['Site', 'Feeds'])
  })
})
