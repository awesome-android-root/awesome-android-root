import { beforeAll, describe, expect, test } from 'bun:test'
import { createMarkdownRenderer } from 'vitepress'
import type { MarkdownRenderer } from 'vitepress'
import { markdownOptions } from '../../docs/.vitepress/markdown/index.ts'

let md: MarkdownRenderer
beforeAll(async () => {
  md = await createMarkdownRenderer(new URL('../../docs', import.meta.url).pathname, markdownOptions)
})

describe('build-time icons', () => {
  test('renders a landing icon with its size and stroke', () => {
    const html = md.render('<LandingIcon name="rocket" :size="24" />')
    expect(html).toContain('class="landing-icon" width="24" height="24"')
    expect(html).toContain('stroke-width="1.75"')
  })

  test('renders a brand mark', () => {
    expect(md.render('<BrandIcon name="github" />')).toContain('class="landing-icon" width="20" height="20"')
  })

  test('rejects an unknown icon', () => {
    expect(() => md.render('<LandingIcon name="missing" />')).toThrow('Unknown icon "missing"')
  })
})
