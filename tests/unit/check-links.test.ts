import { expect, test } from 'bun:test'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkLinks, navigationLinks } from '../../scripts/check-links.ts'
import { entryAnchor } from '../../docs/.vitepress/shared/entries.ts'

async function fixture(files: Record<string, string>, run: (root: string) => Promise<void>) {
  const root = mkdtempSync(join(tmpdir(), 'aar-links-'))
  try {
    for (const [file, contents] of Object.entries(files)) {
      const path = join(root, file)
      mkdirSync(join(path, '..'), { recursive: true })
      writeFileSync(path, contents)
    }
    await run(root)
  } finally { rmSync(root, { recursive: true, force: true }) }
}

test('shared VitePress anchors, references, encoded clean URLs, assets and entry links resolve under a base', async () => {
  const name = 'AdAway'
  const url = 'https://github.com/AdAway/AdAway'
  await fixture({
    'index.md': `---
description: "[not a link](missing.md)"
---
# Home
[formatted heading](/android-root/guide%20name.html?view=1#root-guide)
[duplicate heading][guide]

[guide]: ./guide%20name.md#root-guide-1
[explicit h1](guide%20name.md#manual)
[HTML id](guide%20name.md#custom)
[linked heading](guide%20name.md#api-guide)
[module](/android-root/apps-and-modules/tools#${entryAnchor(name, url)})
![logo](/android-root/images/logo.svg)
[hub](/android-root/rooting-guides/)
[sitemap](/android-root/sitemap.xml)
[updates feed](/android-root/updates/feed.xml)
\`[inline example](missing.md)\`
\`\`\`\`md
\`\`\`
[example, not a real link](missing.md)
\`\`\`\`
`,
    'guide name.md': '# Manual {#manual}\n## **Root** Guide\n## **Root** Guide\n## [API](https://example.org) Guide\n<span id="custom"></span>\n',
    'apps-and-modules/tools.md': `# Tools\n- **[${name}](${url})** - Blocks ads. \`FOSS\`\n`,
    'rooting-guides/index.md': '# Guides\n',
    'public/images/logo.svg': '<svg></svg>'
  }, async (root) => {
    const result = await checkLinks(root, '/android-root/')
    expect(result.errors).toEqual([])
    // Generated files (the sitemap and the updates feeds) resolve without a source file.
    expect(result.checked).toBe(10)
    // The heading API link and the AdAway entry link are external: skipped
    // here (reported separately), never counted as checked internal links.
    expect(result.externalSkipped).toBe(2)
  })
})

test('missing references, anchors, images and traversal fail instead of being silently allowed', async () => {
  await fixture({
    'index.md': '# Home\n[broken][ref]\n\n[ref]: missing.md\n\n[local](#absent)\n[other](guide.html#absent)\n![image](/images/missing.svg)\n[escape](../outside.md)\n',
    'guide.md': '## Existing\n'
  }, async (root) => {
    const result = await checkLinks(root)
    expect(result.errors).toHaveLength(5)
    expect(result.errors.join('\n')).toContain('missing anchor #absent on guide.md')
    expect(result.errors.join('\n')).toContain('broken link "/images/missing.svg"')
    expect(result.errors.every((error) => /^index\.md:\d+:/.test(error))).toBe(true)
  })
})

test('navigation and sidebar routes and anchors are validated alongside Markdown links', async () => {
  await fixture({
    'index.md': '# Home\n',
    'guide.md': '## Existing\n'
  }, async (root) => {
    const links = navigationLinks(
      [{ text: 'Guide', link: '/guide#existing' }, { text: 'GitHub', link: 'https://github.com/example' }],
      { '/guide': [{ text: 'Group', items: [{ text: 'Missing Anchor', link: '/guide#absent' }, { text: 'Missing Page', link: '/nope' }] }] },
      '/sub/'
    )
    const result = await checkLinks(root, '/sub/', links)
    expect(result.errors).toEqual([
      'sidebar.ts:sidebar/guide/Group/Missing Anchor: missing anchor #absent on guide.md',
      'sidebar.ts:sidebar/guide/Group/Missing Page: broken link "/sub/nope"'
    ])
  })
})
