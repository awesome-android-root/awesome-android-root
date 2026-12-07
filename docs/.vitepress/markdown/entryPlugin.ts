import type MarkdownIt from 'markdown-it'
import { CHIP_LABELS, entryAnchor, parseEntryLine } from '../shared/entries.ts'

const DIRECTORY = 'apps-and-modules/'
const isDirectoryPage = (path?: string): path is string =>
  path?.startsWith(DIRECTORY) === true && path !== `${DIRECTORY}index.md`

const chipLabels = (rest: string): string[] =>
  [...rest.matchAll(/`(FOSS|Proprietary|\[M\]|\[K\]|\[A\]|\[LSP\])`/g)].map((match) => CHIP_LABELS[match[1] ?? ''] ?? '')

/**
 * One pass over a category page: insert the filter bar, then give each entry
 * a stable deep link and its filter metadata, and render recognized inline
 * tags as chips. Non-directory pages are left untouched.
 */
export function entryPlugin(md: MarkdownIt): void {
  md.core.ruler.push('directory-entries', (state) => {
    const path = (state.env as { relativePath?: string }).relativePath
    if (!isDirectoryPage(path)) return
    const tokens = state.tokens
    const lines = state.src.split('\n')

    // The filter bar goes directly after the page intro paragraph.
    const title = tokens.findIndex((token) => token.type === 'heading_open' && token.tag === 'h1')
    const introEnd = tokens.findIndex((token, index) => index > title && token.type === 'paragraph_close')
    if (title >= 0 && introEnd >= 0) {
      const filter = new state.Token('html_block', '', 0)
      filter.content = '<FilterBar />\n'
      tokens.splice(introEnd + 1, 0, filter)
    }

    const seen = new Set<string>()
    for (const [index, item] of tokens.entries()) {
      if (item.type !== 'list_item_open' || !item.map) continue
      const entry = parseEntryLine(lines[item.map[0]] ?? '')
      if (!entry) continue

      const id = entryAnchor(entry.rawName, entry.url)
      if (seen.has(id)) throw new Error(`Duplicate search anchor ${id} in ${path}`)
      seen.add(id)

      const chips = chipLabels(entry.rest)
      item.attrJoin('class', 'directory-entry')
      item.attrSet('id', id)
      item.attrSet('data-pagefind-ignore', 'all')
      item.attrSet('data-frameworks', chips.join(' '))
      item.attrSet('data-license', chips.find((chip) => chip === 'FOSS' || chip === 'Proprietary') ?? '')

      const inline = tokens[index + 1]?.type === 'paragraph_open' ? tokens[index + 2] : undefined
      for (const child of inline?.children ?? []) {
        const label = child.type === 'code_inline' ? CHIP_LABELS[child.content] : undefined
        if (!label) continue
        child.type = 'html_inline'
        child.content = `<span class="entry-chip entry-chip--${label.toLowerCase()}">${label}</span>`
      }
    }
  })
}
