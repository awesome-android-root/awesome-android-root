import type { Theme } from 'vitepress'
import { defineAsyncComponent, defineComponent, h, onMounted, onUnmounted, ref } from 'vue'
import DefaultTheme from 'vitepress/theme'
import './style.css'
import './custom.css'
import FilterBar from './components/FilterBar.tsx'
import DocExtras from './components/DocExtras.tsx'
import StepChecklist from './components/StepChecklist.tsx'
import OfflineNotice from './OfflineNotice.tsx'
import BackToTop from './BackToTop.tsx'
import StoreLink from './components/StoreLink.tsx'
import ThemeToggle from './components/ThemeToggle.tsx'
import PagefindSearch from './components/PagefindSearch.tsx'
import UpdatesList from './components/UpdatesList.tsx'
import UpdateMeta from './components/UpdateMeta.tsx'
import LatestUpdates from './components/LatestUpdates.tsx'

// The one signature detail: a quiet monospace kicker naming the frameworks this
// directory actually covers. It uses the product's own nouns, not a tagline.
const HeroKicker = () =>
  h('div', { class: 'hero-kicker' }, [
    h('span', { class: 'hero-kicker-dot' }),
    'Magisk · KernelSU · APatch · LSPosed'
  ])

// Browsers without WebMCP do not need its integration code or helpers.
// Check support after mount to keep browser globals out of SSR.
const WebMcp = defineComponent(() => {
  const supported = ref(false)
  // Covers a failed lazy import and an unmount before registration finishes.
  const ready = Promise.withResolvers<void>()
  const Tools = defineAsyncComponent(async () => {
    try { return await import('./WebMcp.tsx') }
    catch (error) {
      ready.resolve()
      throw error
    }
  })
  onMounted(() => {
    const modelContext = document.modelContext
    if (typeof modelContext?.registerTool !== 'function') return
    modelContext.waitForToolsUntil?.(ready.promise)
    supported.value = true
  })
  onUnmounted(() => ready.resolve())
  return () => supported.value ? h(Tools, { onRegistered: () => ready.resolve() }) : null
})

export default {
  extends: DefaultTheme,

  Layout: () => {
    return h(DefaultTheme.Layout, null, {
      'doc-before': () => [h(DocExtras), h(UpdateMeta)],
      'nav-bar-content-before': () => h(PagefindSearch),
      'nav-bar-content-after': () => [h(ThemeToggle)],
      'home-hero-info-before': () => h(HeroKicker),
      'layout-bottom': () => [
        h(OfflineNotice),
        h(BackToTop),
        h(WebMcp)
      ]
    })
  },

  enhanceApp({ app }) {
    app.component('StepChecklist', StepChecklist)
    app.component('FilterBar', FilterBar)
    app.component('StoreLink', StoreLink)
    app.component('UpdatesList', UpdatesList)
    app.component('LatestUpdates', LatestUpdates)
  }
} satisfies Theme
