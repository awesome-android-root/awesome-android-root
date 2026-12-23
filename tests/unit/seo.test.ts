import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { TransformContext } from 'vitepress'
import { sitemap, transformHead } from '../../docs/.vitepress/site/seo.ts'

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
  const noCache = new RegExp('^(/[^\\n]*\\n(?:  [^\\n]*\\n)*?  Cache-Control: no-cache(?:\\n|$))', 'gm')
  const patterns = [...headers.matchAll(noCache)].map((match) => match[1]!.split('\n')[0])
  // Generated per deploy and consumed by agents: llms index/bundle, the
  // WebMCP page index and every per-page Markdown copy.
  for (const pattern of ['/llms.txt', '/llms-full.txt', '/page-index.json', '/*.md']) {
    expect(patterns).toContain(pattern)
  }
})
