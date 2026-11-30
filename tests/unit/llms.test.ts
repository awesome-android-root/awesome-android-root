import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve, sep } from 'node:path'
import { createMarkdownRenderer } from 'vitepress'
import type { MarkdownRenderer } from 'vitepress'
import { markdownOptions } from '../../docs/.vitepress/markdown/index.ts'
import { LLMS_SECTIONS } from '../../docs/.vitepress/site/llms.ts'
import { markdownDestination, PLUGIN_BUNDLE_SEPARATOR, rewriteMarkdownLinks, splitPluginBundle } from '../../scripts/llms-output.ts'
import type { LinkContext } from '../../scripts/llms-output.ts'
import { markdownTitle, pageLocations, UNLISTED_PAGES } from '../../scripts/page-index.ts'

const DOCS = resolve(import.meta.dirname, '../../docs')

describe('LLM navigation', () => {
  const links = LLMS_SECTIONS.flatMap((section) => section.items.map((item) => item.link))

  test('maps source pages cleanly and lists every published documentation page once', () => {
    expect(pageLocations('index.md')).toEqual({ route: '/', markdown: '/index.md' })
    expect(pageLocations('rooting-guides/index.md')).toEqual({ route: '/rooting-guides/', markdown: '/rooting-guides.md' })
    expect(markdownTitle('# Root Frameworks {#magisk-vs-kernelsu}\n')).toBe('Root Frameworks')
    const routes = readdirSync(DOCS, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.md') && !file.split(sep).some((part) => part.startsWith('.') || part === 'public' || part === 'node_modules'))
      .map((file) => file.split(sep).join('/'))
      .filter((file) => !UNLISTED_PAGES.includes(file))
      .map((file) => pageLocations(file).route)
    expect(links.length).toBe(new Set(links).size)
    expect(links.toSorted()).toEqual(routes.toSorted())
  })
})

describe('internal link rewriting', () => {
  let docs: string
  let md: MarkdownRenderer
  let context: LinkContext
  const files: Record<string, string> = {
    'index.md': '# Home\n',
    'faqs.md': '# FAQ\n\n## Question\n',
    'rooting-guides/index.md': '# Guides\n',
    'rooting-guides/magisk-guide.md': '# Magisk\n\n## Install\n',
    'apps-and-modules/index.md': '# Apps\n',
    'apps-and-modules/system.md': '# System\n\n## VBMeta Mods\n',
    'general-guides/ad blocking.md': '# Ad blocking\n',
    'unpublished.md': '# Not published\n',
    'public/images/logo.svg': '<svg/>'
  }
  beforeAll(async () => {
    docs = mkdtempSync(join(tmpdir(), 'aar-llms-'))
    for (const [file, content] of Object.entries(files)) {
      mkdirSync(dirname(join(docs, file)), { recursive: true })
      writeFileSync(join(docs, file), content)
    }
    md = await createMarkdownRenderer(docs, markdownOptions, '/')
    context = { docs, base: '/', published: new Set(Object.keys(files).filter((file) => file.endsWith('.md') && file !== 'unpublished.md')) }
  })
  afterAll(() => rmSync(docs, { recursive: true, force: true }))

  test('resolves against the source page and maps directory indexes to section copies', () => {
    const fromIndex = (href: string) => markdownDestination(href, 'rooting-guides/index.md', context)
    const fromGuide = (href: string) => markdownDestination(href, 'rooting-guides/magisk-guide.md', context)
    // rooting-guides/index.md is published at /rooting-guides.md, one level higher.
    expect(fromIndex('./magisk-guide.md')).toBe('/rooting-guides/magisk-guide.md')
    expect(fromIndex('./magisk-guide')).toBe('/rooting-guides/magisk-guide.md')
    expect(fromIndex('../faqs.md')).toBe('/faqs.md')
    expect(fromIndex('/faqs')).toBe('/faqs.md')
    expect(fromGuide('./')).toBe('/rooting-guides.md')
    expect(fromGuide('../apps-and-modules/')).toBe('/apps-and-modules.md')
    expect(fromGuide('/')).toBe('/index.md')
    expect(fromGuide('./kernelsu-missing.md')).toBeUndefined()
    expect(fromIndex('./magisk-guide.md?tab=cli#install')).toBe('/rooting-guides/magisk-guide.md?tab=cli#install')
    expect(fromIndex('../general-guides/ad%20blocking.md#a%20b')).toBe('/general-guides/ad%20blocking.md#a%20b')
  })

  test('never rewrites external, fragment, unpublished or root-relative asset links', () => {
    const fromIndex = (href: string) => markdownDestination(href, 'index.md', context)
    for (const href of ['https://example.org/faqs.md', 'mailto:team@example.org', 'tel:+15550100', '//cdn.example.org/a.md', '#question', '', '/sitemap.xml', 'unpublished.md', '/images/logo.svg', '%E0%A4%A']) {
      expect(fromIndex(href)).toBeUndefined()
    }
    expect(fromIndex('images/logo.svg')).toBe('/images/logo.svg')
  })

  test('adds the configured base to rewritten links', () => {
    const based = { ...context, base: '/aar/' }
    expect(markdownDestination('./magisk-guide.md', 'rooting-guides/index.md', based)).toBe('/aar/rooting-guides/magisk-guide.md')
    expect(markdownDestination('/aar/faqs#question', 'rooting-guides/index.md', based)).toBe('/aar/faqs.md#question')
    // Root-relative public and generated files keep their path and gain the base once.
    expect(markdownDestination('/images/logo.svg', 'index.md', based)).toBe('/aar/images/logo.svg')
    expect(markdownDestination('/aar/images/logo.svg', 'index.md', based)).toBeUndefined()
    expect(markdownDestination('/sitemap.xml', 'index.md', based)).toBe('/aar/sitemap.xml')
    expect(markdownDestination('/robots-missing.txt', 'index.md', based)).toBeUndefined()
  })

  test('rewrites inline links and images while keeping frontmatter, code and other links intact', () => {
    const input = [
      '---',
      'url: /rooting-guides.md',
      'description: See [Magisk](./magisk-guide.md)',
      '---',
      '',
      '# Guides',
      '',
      'Read [Magisk](./magisk-guide.md#install), the [FAQ](../faqs.md), [top](#guides), [upstream](https://example.org/a.md) and [mail](mailto:a@example.org).',
      '',
      '- [Apps](../apps-and-modules/) and `[not a link](./magisk-guide.md)`',
      '',
      '| Page | Note |',
      '| --- | --- |',
      '| [System](../apps-and-modules/system.md#vbmeta-mods) | `./magisk-guide.md` |',
      '',
      '> [Quoted](./magisk-guide)',
      '',
      '```md',
      '[example](./magisk-guide.md)',
      '```',
      '',
      '    [indented code](./magisk-guide.md)',
      '',
      '[![badge](/images/logo.svg)](<./magisk-guide.md>)',
      ''
    ].join('\n')
    const { markdown, rewritten } = rewriteMarkdownLinks(md, input, 'rooting-guides/index.md', context)
    expect(rewritten).toBe(6)
    expect(markdown).toBe(input
      .replace('Read [Magisk](./magisk-guide.md#install), the [FAQ](../faqs.md)', 'Read [Magisk](/rooting-guides/magisk-guide.md#install), the [FAQ](/faqs.md)')
      .replace('- [Apps](../apps-and-modules/)', '- [Apps](/apps-and-modules.md)')
      .replace('| [System](../apps-and-modules/system.md#vbmeta-mods)', '| [System](/apps-and-modules/system.md#vbmeta-mods)')
      .replace('> [Quoted](./magisk-guide)', '> [Quoted](/rooting-guides/magisk-guide.md)')
      .replace('(<./magisk-guide.md>)', '(/rooting-guides/magisk-guide.md)'))
    expect(markdown).toContain('description: See [Magisk](./magisk-guide.md)')
    expect(markdown).toContain('[example](./magisk-guide.md)\n```')
    expect(markdown).toContain('    [indented code](./magisk-guide.md)')
    expect(rewriteMarkdownLinks(md, markdown, 'rooting-guides/index.md', context)).toEqual({ markdown, rewritten: 0 })
  })

  test('refuses ambiguous or unsupported link syntax instead of guessing', () => {
    expect(() => rewriteMarkdownLinks(md, 'See [Magisk](./magisk-guide.md) and `[x](./magisk-guide.md)`.\n', 'rooting-guides/index.md', context))
      .toThrow('found 2 candidate(s), expected 1')
    expect(() => rewriteMarkdownLinks(md, 'See [Magisk][m].\n\n[m]: ./magisk-guide.md\n', 'rooting-guides/index.md', context))
      .toThrow('use an inline [text](link)')
  })
})

describe('plugin bundle', () => {
  const copies = new Map([
    ['/a.md', '---\nurl: /a.md\n---\n\n# A\n\n---\n\nStill A, after a thematic break.\n'],
    ['/b.md', '---\nurl: /b.md\n---\n\n# B {#b}\n\n```sh\necho "---"\n```\n']
  ])

  test('splits the plugin bundle by exact copies, not by --- lines', () => {
    const bundle = [copies.get('/b.md'), copies.get('/a.md')].join(PLUGIN_BUNDLE_SEPARATOR)
    expect(splitPluginBundle(bundle, copies)).toEqual(['/b.md', '/a.md'])
    expect(() => splitPluginBundle(`${bundle}${PLUGIN_BUNDLE_SEPARATOR}${copies.get('/a.md')}`, copies)).toThrow('does not match any unused')
    expect(() => splitPluginBundle(`${bundle}extra`, copies)).toThrow('expected a document separator')
    expect(() => splitPluginBundle('# Unknown\n', copies)).toThrow('does not match any unused')
  })
})
