import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { TransformContext } from 'vitepress'
import { sitemap, socialImage, transformHead } from '../../docs/.vitepress/site/seo.ts'

test('the maintainer-only count page is noindex and kept out of the sitemap', async () => {
  const robots = (relativePath: string) => transformHead({ pageData: { relativePath, title: 'T', description: 'D', frontmatter: {} } } as unknown as TransformContext)
    .find(([tag, attrs]) => tag === 'meta' && attrs.name === 'robots')?.[1].content
  expect(robots('count.md')).toBe('noindex, follow')
  expect(robots('faqs.md')).toBeUndefined()

  const kept = await sitemap?.transformItems?.(['404', 'count', 'count.html', 'faqs', ''].map((url) => ({ url })))
  expect(kept?.map((item) => item.url)).toEqual(['faqs', ''])
})

test('AI-facing build outputs revalidate instead of serving stale CDN copies', () => {
  const headers = readFileSync(join(resolve(import.meta.dirname, '../..'), 'docs/public/_headers'), 'utf8')
  // Generated per deploy and consumed by agents: llms index/bundle, the
  // WebMCP page index and every per-page Markdown copy (`/*.md` splat).
  for (const pattern of ['/llms.txt', '/llms-full.txt', '/page-index.json', '/*.md']) {
    expect(headers).toContain(`${pattern}\n  Cache-Control: no-cache`)
  }
})

/** JSON-LD nodes a page emits, keyed by `@type`. */
const schemaOf = (relativePath: string, frontmatter: Record<string, unknown> = {}) => {
  const script = transformHead({ pageData: { relativePath, title: 'T', description: 'D', frontmatter } } as unknown as TransformContext)
    .find(([tag, attrs]) => tag === 'script' && attrs.type === 'application/ld+json')?.[2]
  return (JSON.parse(script ?? '{"@graph":[]}') as { '@graph': { '@type': string; [key: string]: unknown }[] })['@graph']
}
const meta = (relativePath: string, key: string, frontmatter: Record<string, unknown> = {}) =>
  transformHead({ pageData: { relativePath, title: 'T', description: 'D', frontmatter } } as unknown as TransformContext)
    .filter(([tag, attrs]) => tag === 'meta' && (attrs.property === key || attrs.name === key))
    .map(([, attrs]) => attrs.content)

test('the updates index is a CollectionPage and its posts are Articles', () => {
  const index = schemaOf('updates/index.md')
  expect(index.map((node) => node['@type'])).toContain('CollectionPage')
  expect(index.map((node) => node['@type'])).not.toContain('Article')

  const post = schemaOf('updates/2026-12-31-example.md', { date: '2026-12-31', image: '/images/updates.png' })
  expect(post.map((node) => node['@type'])).toContain('Article')
  const article = post.find((node) => node['@type'] === 'Article')
  expect(article).toMatchObject({
    datePublished: '2026-12-31T00:00:00.000Z',
    dateModified: '2026-12-31T00:00:00.000Z',
    image: 'https://awesome-android-root.xyz/images/updates.png'
  })
})

test('social images and feed links follow the configured base path', () => {
  expect(socialImage('/images/og.png', '/')).toBe('https://awesome-android-root.xyz/images/og.png')
  expect(socialImage('/images/og.png', '/repo/')).toBe('https://awesome-android-root.xyz/repo/images/og.png')
  expect(socialImage('images/updates.png', '/repo/')).toBe('https://awesome-android-root.xyz/repo/images/updates.png')
  // An absolute URL is already complete and must not be rewritten.
  expect(socialImage('https://cdn.test/a.png', '/repo/')).toBe('https://cdn.test/a.png')
  expect(meta('updates/2026-12-31-example.md', 'og:image', { image: '/images/updates.png' }))
    .toEqual(['https://awesome-android-root.xyz/images/updates.png'])
  // Unchanged default so a post without an image keeps the site card.
  expect(meta('faqs.md', 'og:image')).toEqual(['https://awesome-android-root.xyz/images/og.png'])
})
