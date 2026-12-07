import type { MarkdownOptions } from 'vitepress'
import { entryPlugin } from './entryPlugin.ts'
import { iconPlugin } from './iconPlugin.ts'
import { storeLinkPlugin } from './storeLinkPlugin.ts'

/** One Markdown/anchor pipeline for VitePress, search records and link checks. */
export const markdownOptions: MarkdownOptions = {
  cache: true,
  anchor: { level: [2, 3, 4] },
  image: { lazyLoad: true },
  config(md) {
    md.use(iconPlugin)
    md.use(storeLinkPlugin)
    md.use(entryPlugin)
  }
}
