import { fileURLToPath } from 'node:url'
import { defineConfig, type DefaultTheme } from 'vitepress'
import { withPwa } from '@vite-pwa/vitepress'
import { finalizeLlmsOutputs } from '../../scripts/llms-output.ts'
import { writePageIndex } from '../../scripts/page-index.ts'
import { buildSearchIndex } from '../../scripts/search-index.ts'
import { markdownOptions } from './markdown/index.ts'
import { SITE, SITE_NAME } from './site/seo.ts'
import { LLMS_DESCRIPTION, LLMS_SECTIONS } from './site/llms.ts'
import { pwa } from './site/pwa.ts'
import { head, sitemap, transformHead } from './site/seo.ts'
import { nav, sidebar } from './site/sidebar.ts'
import { buildUpdatesFeeds } from './site/updates-feed.ts'
import { unpublishedUpdateFiles } from './site/updates-source.ts'
import { vite } from './site/vite.ts'

// Composition only: site constants, SEO, navigation, PWA and Vite settings live
// in ./site/, and the Markdown pipeline lives in ./markdown/.
export default withPwa(defineConfig<DefaultTheme.Config>({
  lang: 'en-US',
  appearance: 'dark',
  base: process.env.SITE_BASE || '/',
  // Drafts (`draft: true`) and `_` files in docs/updates are not built: no
  // route, no feed item, no sitemap entry and no search entry.
  srcExclude: unpublishedUpdateFiles(fileURLToPath(new URL('../', import.meta.url))),
  async buildEnd(site) {
    await buildSearchIndex(site.outDir, site.srcDir)
    // vitepress-plugin-llms has written llms.txt, llms-full.txt and the
    // per-page Markdown copies during the client build; fix their links and
    // structure before the page index reads the copies.
    const llms = await finalizeLlmsOutputs({
      outDir: site.outDir,
      srcDir: site.srcDir,
      pages: site.pages,
      base: site.site.base,
      title: SITE_NAME,
      description: LLMS_DESCRIPTION,
      origin: SITE,
      sections: LLMS_SECTIONS
    })
    console.log(`LLM outputs: ${llms.links} internal links rewritten in ${llms.copies} Markdown copies; llms-full.txt has ${llms.documents} documents`)
    const updates = await buildUpdatesFeeds(site)
    console.log(`Updates feeds: ${updates} posts in ${site.outDir}/updates/{feed.xml,atom.xml,feed.json}`)
    const pages = await writePageIndex(site.outDir, site.srcDir, site.pages)
    console.log(`WebMCP page index: ${pages} pages in ${site.outDir}/page-index.json`)
  },
  title: SITE_NAME,
  ignoreDeadLinks: false,
  cleanUrls: true,
  lastUpdated: true,
  sitemap,
  transformHead,
  vite,
  pwa,
  markdown: markdownOptions,
  head,

  themeConfig: {
    logo: {
      light: '/images/logo.svg',
      dark: '/images/logo_dark.svg',
      alt: 'Awesome Android Root Logo'
    },

    nav,
    sidebar,

    footer: {
      message: `
        <span class="vp-footer-links">
          <a href="/contributing">Contribute</a>
          <span class="vp-footer-sep" aria-hidden="true">•</span>
          <a href="/legal-disclaimer">Legal</a>
          <span class="vp-footer-sep" aria-hidden="true">•</span>
          <a href="https://github.com/awesome-android-root/awesome-android-root">GitHub</a>
        </span>
      `,
      copyright: `Copyright © ${new Date().getFullYear()} Awesome Android Root Project`
    },

    editLink: {
      pattern: 'https://github.com/awesome-android-root/awesome-android-root/edit/main/docs/:path',
      text: 'Suggest an edit on GitHub'
    },

    outline: {
      level: 2,
      label: 'On this page'
    },
    socialLinks: [
      // Theme social links are not base-prefixed, so build the URL here.
      { icon: 'rss', link: `${process.env.SITE_BASE || '/'}updates/feed.xml`, ariaLabel: 'Updates RSS feed' },
      { icon: 'x', link: 'https://x.com/awsm_and_root' },
      { icon: 'github', link: 'https://github.com/awesome-android-root/awesome-android-root' }
    ],
  },
}))
