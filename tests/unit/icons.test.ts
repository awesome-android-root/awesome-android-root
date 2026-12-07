import { describe, expect, test } from 'bun:test'
import MarkdownIt from 'markdown-it'
import { iconPlugin } from '../../docs/.vitepress/markdown/iconPlugin.ts'

const render = (source: string): string => {
  const md = new MarkdownIt({ html: true })
  md.use(iconPlugin)
  return md.render(source)
}

describe('build-time icons', () => {
  test('renders a landing icon with its size and stroke', () => {
    const html = render('<LandingIcon name="rocket" :size="24" />')
    expect(html).toContain('class="landing-icon" width="24" height="24"')
    expect(html).toContain('stroke-width="1.75"')
  })

  test('renders a brand mark', () => {
    expect(render('<BrandIcon name="github" />')).toContain('class="landing-icon" width="20" height="20"')
  })

  test('rejects an unknown icon', () => {
    expect(() => render('<LandingIcon name="missing" />')).toThrow('Unknown icon "missing"')
  })
})
