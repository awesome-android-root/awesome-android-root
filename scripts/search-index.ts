import { readFile, readdir, rename, rm, stat } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { createMarkdownRenderer } from 'vitepress'
import { close, createIndex } from 'pagefind'
import { markdownOptions } from '../docs/.vitepress/markdown/index.ts'
import { entryAnchor, FRAMEWORK_LABELS } from '../docs/.vitepress/shared/entries.ts'
import { loadParsedEntries } from './app-entries.ts'
import { mapWithConcurrency } from './concurrency.ts'

/**
 * Pagefind calls in flight at once. Profiling the build showed concurrent
 * `addHTMLFile` calls are safe (the WASM backend executes each call
 * atomically and queues the rest) and faster than awaiting every file
 * sequentially; 4 is deliberately conservative for a WASM-backed API.
 */
export const PAGEFIND_CONCURRENCY = 4

/** Labels Pagefind indexes for a framework tag; `[LSP]` also names Xposed. */
const FRAMEWORK_SEARCH_LABELS: Readonly<Record<string, string>> = {
  ...FRAMEWORK_LABELS,
  '[LSP]': 'LSPosed Xposed'
}
const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---/
const EXCLUDED_FRONTMATTER_RE = /^(?:search:\s*false|layout:\s*home)\s*$/m
const UI_FILE_RE = /^pagefind-(?:ui|modular-ui|component-ui)\.(?:js|css)$/

const escapeHtml = (text: string): string => text.replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]!)

/** GitHub/GitLab owner and repository names, for search on developer names. */
export function developerTerms(url: string): string {
  try {
    const parsed = new URL(url)
    if (parsed.hostname !== 'github.com' && parsed.hostname !== 'gitlab.com') return ''
    const parts = parsed.pathname.split('/').filter(Boolean).slice(0, 2).map(decodeURIComponent)
    return [...new Set(parts.flatMap((part) => [
      part,
      part.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ')
    ]))].join(' ')
  } catch { return '' }
}

const check = (response: { errors: string[] }): void => {
  if (response.errors.length) throw new Error(`Pagefind: ${response.errors.join('\n')}`)
}

async function measureDirectory(dir: string): Promise<{ bytes: number; files: number }> {
  let bytes = 0
  let files = 0
  for (const entry of await readdir(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue
    bytes += (await stat(join(entry.parentPath, entry.name))).size
    files++
  }
  return { bytes, files }
}

/** Stage output so failed indexing/cleanup never publishes a partial index. */
export async function buildSearchIndex(outDir: string, srcDir: string): Promise<void> {
  const outputPath = join(outDir, 'pagefind')
  const stagingPath = join(outDir, '.pagefind-staging')
  const backupPath = join(outDir, '.pagefind-previous')
  await rm(stagingPath, { recursive: true, force: true })
  await rm(backupPath, { recursive: true, force: true })
  const started = performance.now()
  try {
    // The complete new index is generated and validated before the published
    // directory is touched, so every failure path below keeps the old index.
    const counts = await writeSearchIndex(stagingPath, outDir, srcDir)
    const hadPrevious = await rename(outputPath, backupPath).then(() => true, (error: { code?: string }) => {
      if (error.code === 'ENOENT') return false
      throw error
    })
    try {
      await rename(stagingPath, outputPath)
    } catch (error) {
      // Rollback: publish nothing rather than shipping a missing/broken index.
      if (hadPrevious) await rename(backupPath, outputPath).catch(() => {})
      throw error
    }
    await rm(backupPath, { recursive: true, force: true })
    const { bytes, files } = await measureDirectory(outputPath)
    console.log(`Pagefind: indexed ${counts.pages} documentation pages and ${counts.entries} verified entry destinations in ${(performance.now() - started).toFixed(0)}ms, ${(bytes / 1024 / 1024).toFixed(2)}MB across ${files} files in ${relative(process.cwd(), outputPath)}`)
  } finally {
    await rm(stagingPath, { recursive: true, force: true })
  }
}

async function writeSearchIndex(outputPath: string, outDir: string, srcDir: string): Promise<{ pages: number; entries: number }> {
  const renderer = await createMarkdownRenderer(srcDir, markdownOptions)
  const created = await createIndex({
    rootSelector: '.vp-doc',
    forceLanguage: 'en',
    includeCharacters: '+#',
    // `.directory-legend` is the directory filter bar: interactive chrome
    // (chips, counts, placeholder) repeated on every category page, not
    // content. Its framework words would otherwise index twice per page.
    excludeSelectors: ['.header-anchor', '.store-badge', '.store-separator', '.directory-legend', 'svg', 'button']
  })
  check(created)
  const index = created.index
  if (!index) throw new Error('Pagefind did not create an index')

  const claimed = new Set<string>()
  const claim = (url: string) => {
    if (claimed.has(url)) throw new Error(`Duplicate search URL: ${url}`)
    claimed.add(url)
  }
  const excludedFiles = new Set<string>()
  const entryTargets = new Map<string, Set<string>>()

  try {
    // Explicit clean URLs, not Pagefind's default .html URLs. All paths remain
    // base-relative; the browser supplies VitePress's base via Pagefind.options.
    // Reading, claiming and anchor bookkeeping happen synchronously first; only
    // the Pagefind calls themselves run through the concurrency pool.
    const pageJobs: { file: string; url: string; html: string }[] = []
    for (const file of await readdir(outDir, { recursive: true })) {
      if (!file.endsWith('.html') || file === '404.html') continue
      const source = join(srcDir, file.replace(/\.html$/, '.md'))
      // node:fs APIs here: this module is bundled into VitePress's config,
      // where the Bun global is not defined.
      const [sourceMarkdown, html] = await Promise.all([
        readFile(source, 'utf8').catch(() => null),
        readFile(join(outDir, file), 'utf8')
      ])
      if (sourceMarkdown === null) continue
      if (EXCLUDED_FRONTMATTER_RE.test(FRONTMATTER_RE.exec(sourceMarkdown)?.[1] ?? '')) {
        excludedFiles.add(file)
        continue
      }
      if (!html.includes('vp-doc')) continue

      const url = '/' + file.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '')
      claim(url)
      // Every synthetic entry below consumes exactly one ignored real <li> ID,
      // so page content and entry content can never be indexed twice.
      if (file.startsWith('apps-and-modules/')) {
        entryTargets.set(file, new Set(
          [...html.matchAll(/<li\b[^>]*\sid="(app-[^"]+)"/g)].map((match) => match[1] ?? '')
        ))
      }
      pageJobs.push({ file, url, html })
    }
    await mapWithConcurrency(pageJobs, PAGEFIND_CONCURRENCY, async ({ file, url, html }) => {
      const result = await index.addHTMLFile({ url, content: html })
      check(result)
      if (result.file.url !== url) throw new Error(`Pagefind changed URL ${url} to ${result.file.url}`)
      if (result.file.uniqueWords === 0) throw new Error(`Empty search page: ${file}`)
    })
    const pages = pageJobs.length

    // Entry records come from the `index:build` cache written just before this
    // VitePress build, so the category files are parsed once per build, not
    // again here. A bare `vitepress build` (no cache, or a stale one) falls
    // back to a fresh parse inside loadParsedEntries.
    const parsedEntries = loadParsedEntries(
      join(srcDir, '..', '.cache', 'app-entries.json'),
      join(srcDir, 'apps-and-modules')
    )
    const entryJobs: { url: string; content: string }[] = []
    for (const { fileName, page, records } of parsedEntries) {
      if (page === 'index') continue
      const targetFile = `apps-and-modules/${fileName.replace(/\.md$/, '.html')}`
      if (excludedFiles.has(targetFile)) continue
      const ids = entryTargets.get(targetFile)
      if (!ids) throw new Error(`Entry category was not rendered/indexed: ${targetFile}`)
      for (const record of records) {
        if (record.kind === 'malformed') throw new Error(`Malformed entry at ${record.file}:${record.line}`)
        const id = entryAnchor(record.name, record.url)
        if (!ids.delete(id)) throw new Error(`Missing or reused rendered entry anchor ${id} in ${targetFile}`)
        const url = `/apps-and-modules/${page}#${id}`
        claim(url)
        const frameworks = record.tags.map((tag) => FRAMEWORK_SEARCH_LABELS[tag] ?? '').filter(Boolean).join(' ')
        const title = escapeHtml(record.name)
        // Preserve Pagefind's default h1 title weight (7), rather than globally
        // boosting all directory pages. Description/aliases remain normal text.
        entryJobs.push({
          url,
          content: `<html lang="en"><body><article class="vp-doc"><h1 data-pagefind-meta="title">${title}</h1><p>${renderer.renderInline(record.description)}</p><p data-pagefind-weight="0.5">${escapeHtml(page.replace(/-/g, ' '))} ${escapeHtml(record.indexSection)} ${frameworks}</p><p data-pagefind-weight="0.5">${escapeHtml(developerTerms(record.url))}</p></article></body></html>`
        })
      }
    }
    await mapWithConcurrency(entryJobs, PAGEFIND_CONCURRENCY, async ({ url, content }) => {
      const result = await index.addHTMLFile({ url, content })
      check(result)
      if (result.file.url !== url || result.file.uniqueWords === 0) throw new Error(`Invalid Pagefind entry result for ${url}`)
    })
    const entries = entryJobs.length
    for (const [file, ids] of entryTargets) {
      if (ids.size) throw new Error(`Rendered entries missing from search in ${file}: ${[...ids].join(', ')}`)
    }

    check(await index.writeFiles({ outputPath }))
    // The custom Vue UI needs the engine/worker/index, not Pagefind's bundled
    // alternative UIs or its optional on-page highlighting script.
    for (const file of await readdir(outputPath)) {
      if (UI_FILE_RE.test(file) || file === 'pagefind-highlight.js') await rm(join(outputPath, file))
    }
    return { pages, entries }
  } finally {
    try { await index.deleteIndex() }
    finally { await close() }
  }
}
