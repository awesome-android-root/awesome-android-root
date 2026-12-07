import { rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { UserConfig } from 'vitepress'
import type { Plugin } from 'vite'
import llmstxt from 'vitepress-plugin-llms'
import { UNLISTED_PAGES } from '../../../scripts/page-index.ts'
import { LLMS_DESCRIPTION, llmsDetails, llmsSidebar, llmsTxtTemplate } from './llms.ts'

const base = process.env.SITE_BASE || '/'

/** Use the site's own font stack instead of VitePress's web-font import. */
const systemFonts: Plugin = {
  name: 'aar-system-fonts',
  enforce: 'pre',
  resolveId(source, importer) {
    return importer?.includes('theme-default') && /(^|\/)styles\/fonts\.css$/.test(source)
      ? fileURLToPath(new URL('../theme/fonts.css', import.meta.url))
      : null
  }
}

/**
 * docs/public/app-index.json stays fetchable through raw.githubusercontent.com,
 * but it is not part of the deployed site, so remove the copy Vite emits.
 */
const dropAppIndex: Plugin = {
  name: 'aar-drop-app-index',
  apply: 'build',
  enforce: 'post',
  closeBundle() {
    rmSync(fileURLToPath(new URL('../dist/app-index.json', import.meta.url)), { force: true })
  }
}

export const vite: NonNullable<UserConfig['vite']> = {
  plugins: [
    llmstxt({
      // A dedicated list with each page once; the visual sidebars repeat
      // links for navigation and would duplicate llms.txt entries.
      sidebar: llmsSidebar,
      customLLMsTxtTemplate: llmsTxtTemplate(base),
      customTemplateVariables: { description: LLMS_DESCRIPTION, details: llmsDetails(base) },
      excludeIndexPage: false,
      // Safety net: a page missing from llmsSidebar still appears, under
      // "Other", and tests/unit/llms.test.ts fails until it is listed.
      includeUnlistedPages: true,
      // Keep 404 and the maintainer-only count page out of llms.txt and
      // llms-full.txt. Their per-page Markdown copies are still emitted, so
      // Accept: text/markdown keeps working for every published route.
      ignoreFilesPerOutput: { llmsTxt: [...UNLISTED_PAGES], llmsFullTxt: [...UNLISTED_PAGES] }
    }),
    systemFonts,
    dropAppIndex
  ],
  build: { target: 'es2024', chunkSizeWarningLimit: 1000 },
  server: {
    warmup: { clientFiles: ['.vitepress/theme/**/*.{ts,tsx}'] },
    allowedHosts: true
  },
  oxc: { jsx: { runtime: 'automatic', importSource: 'vue' }, target: 'es2024' }
}
