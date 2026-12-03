import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, setDefaultTimeout, test } from 'bun:test'
import { launch } from 'puppeteer-core'
import type { Browser, HTTPRequest, Page } from 'puppeteer-core'
import type { ModelTool } from '../docs/.vitepress/theme/utils/mcp.ts'

declare global {
  interface Window {
    mcpTest: {
      tools: Record<string, ModelTool>
      signals: AbortSignal[]
      settled: boolean
    }
  }
}

setDefaultTimeout(30_000)

const base = process.env.SITE_BASE || '/'
const baseURL = `http://127.0.0.1:4173${base}`

let browser: Browser
let stopSuite: (() => Promise<void>) | undefined
let page: Page
let browserErrors: string[]

beforeAll(async () => {
  const occupied = await fetch(baseURL).then(() => true, () => false)
  if (occupied) throw new Error('Browser test port 4173 is already in use; stop that preview first')
  const server = Bun.spawn(['bun', 'run', 'docs:preview', '--host', '0.0.0.0', '--port', '4173'], {
    stdout: 'ignore', stderr: 'pipe'
  })
  const serverLog = new Response(server.stderr).text()
  let launched: Browser | undefined
  stopSuite = async () => {
    try { await launched?.close() }
    finally {
      server.kill()
      await server.exited
    }
  }
  try {
    const deadline = Date.now() + 20_000
    while (true) {
      if (server.exitCode !== null) throw new Error(`Preview exited: ${await serverLog}`)
      if (await fetch(baseURL).then((response) => response.ok, () => false)) break
      if (Date.now() > deadline) throw new Error(`Preview did not start at ${baseURL}`)
      await Bun.sleep(100)
    }
    launched = await launch({
      ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' }),
      args: ['--no-sandbox', '--disable-dev-shm-usage']
    })
    browser = launched
  } catch (error) {
    await stopSuite()
    throw error
  }
})

afterAll(async () => { await stopSuite?.() })

beforeEach(async () => {
  const context = await browser.createBrowserContext()
  page = await context.newPage()
  page.setDefaultTimeout(5_000)
  page.setDefaultNavigationTimeout(10_000)
  browserErrors = []
  page.on('pageerror', (error) => browserErrors.push(error instanceof Error ? error.message : String(error)))
  page.on('console', (message) => { if (message.text().startsWith('[Vue warn]')) browserErrors.push(message.text()) })
})

afterEach(async () => {
  await page?.browserContext().close()
  expect(browserErrors).toEqual([])
})

describe('search', () => {
  test('loads lazily and navigates to an entry by keyboard', async () => {
    const requests: string[] = []
    page.on('request', (request) => {
      if (request.url().includes('/pagefind/') || /\/WebMcp\.[^/]+\.js/.test(request.url())) {
        requests.push(request.url())
      }
    })
    await page.goto(baseURL)
    await page.waitForSelector('.aar-search-button', { visible: true })
    expect(requests).toEqual([])

    await page.keyboard.down('Control')
    await page.keyboard.press('k')
    await page.keyboard.up('Control')
    await page.waitForFunction(() => document.activeElement?.id === 'aar-search-input')
    await page.locator('#aar-search-input').fill('AdAway')
    await page.waitForSelector('[role="option"] strong')
    expect(await page.$eval('[role="option"] strong', (node) => node.textContent)).toBe('AdAway')
    expect(await page.$('[role="option"] mark')).not.toBeNull()

    await page.keyboard.press('ArrowUp')
    await page.waitForFunction(() => {
      const options = document.querySelectorAll('[role="option"]')
      return options.length > 0 && options[options.length - 1].getAttribute('aria-selected') === 'true'
    })
    await page.keyboard.press('ArrowDown')
    await page.waitForFunction(() => document.querySelector('[role="option"]')?.getAttribute('aria-selected') === 'true')
    expect(await page.$eval('#aar-search-input', (node) => node.getAttribute('aria-activedescendant'))).toBe('search-result-0')

    await page.$eval('#aar-search-input', (node) => node.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true })))
    expect(new URL(page.url()).pathname).toBe(new URL(baseURL).pathname)

    await page.keyboard.press('Enter')
    await page.waitForFunction(() => location.hash.startsWith('#app-adaway-') && !document.querySelector('dialog')?.open)
    expect(new URL(page.url()).pathname).toBe(new URL('apps-and-modules/ad-blocking', baseURL).pathname)
    await page.waitForFunction(() => document.getElementById(location.hash.slice(1)) !== null)
    expect(await page.evaluate(() => document.getElementById(location.hash.slice(1))?.textContent)).toContain('AdAway')
    expect(requests.filter((url) => url.endsWith('/pagefind.js'))).toHaveLength(1)

    await page.locator('.aar-search-button').click()
    await page.waitForFunction(() => document.activeElement?.id === 'aar-search-input')
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => !document.querySelector('dialog')?.open && document.activeElement?.classList.contains('aar-search-button'))
  })

  test('retries a failed engine request without reloading the page', async () => {
    await page.setCacheEnabled(false)
    const blockEngine = (request: HTTPRequest) => {
      if (/\/pagefind\/pagefind\.js(?:\?.*)?$/.test(request.url())) void request.abort()
      else void request.continue()
    }
    await page.setRequestInterception(true)
    page.on('request', blockEngine)
    await page.goto(baseURL)
    await page.locator('.aar-search-button').click()
    await page.locator('#aar-search-input').fill('AdAway')
    await page.waitForFunction(() => document.querySelector('.search-status')?.textContent?.includes('Search is unavailable'))
    page.off('request', blockEngine)
    await page.setRequestInterception(false)
    await page.locator('.search-status button').click()
    await page.waitForSelector('[role="option"] strong')
    expect(await page.$eval('[role="option"] strong', (node) => node.textContent)).toBe('AdAway')
    expect(page.url()).toBe(baseURL)
    expect(await page.evaluate(() => document.activeElement?.id)).toBe('aar-search-input')
  })
})

describe('directory filters', () => {
  async function waitForAllEntries() {
    await page.waitForFunction(() => {
      const total = document.querySelectorAll('.directory-entry').length
      return total > 0 && document.querySelector('.filter-count')?.textContent?.includes(`${total} of ${total}`)
    })
  }

  test('filters entries, syncs URL state and rebinds across category navigation', async () => {
    await page.setViewport({ width: 1440, height: 900 })
    await page.goto(new URL('apps-and-modules/ad-blocking?other=keep#dns-network-filtering', baseURL).href)
    await waitForAllEntries()

    await page.locator('.filter-trigger').click()
    await page.locator('.filter-chip:nth-child(1)').click()
    await page.locator('.filter-chip:nth-child(2)').click()
    await page.select('.filter-license select', 'FOSS')
    await page.locator('.filter-dialog-header button').click()
    await page.waitForFunction(() => location.search.includes('framework=Magisk+KernelSU') && location.search.includes('license=FOSS'))

    const params = new URL(page.url()).searchParams
    expect(params.get('framework')).toBe('Magisk KernelSU')
    expect(params.get('license')).toBe('FOSS')
    expect(params.get('other')).toBe('keep')
    expect(new URL(page.url()).hash).toBe('#dns-network-filtering')
    expect(await page.$$eval('.directory-entry:not([hidden])', (entries) => entries.every((entry) => {
      const el = entry as HTMLElement
      return /(?:^| )(?:Magisk|KernelSU)(?: |$)/.test(el.dataset.frameworks ?? '') && el.dataset.license === 'FOSS'
    }))).toBe(true)

    await page.locator('.filter-search input').fill('Bindhosts')
    await page.waitForFunction(() => document.querySelector('.filter-count')?.textContent?.startsWith('1 of '))
    expect(await page.$eval('#ad-tracker-blocking', (node) => (node as HTMLElement).hidden)).toBe(false)
    expect(await page.$eval('#dns-network-filtering', (node) => (node as HTMLElement).hidden)).toBe(true)

    await page.reload()
    await page.waitForFunction(() => document.querySelector('.filter-count')?.textContent?.startsWith('1 of '))
    expect(await page.$eval('.filter-search input', (node) => (node as HTMLInputElement).value)).toBe('Bindhosts')
    expect(await page.$eval('.filter-active', (node) => node.textContent)).toContain('Magisk')
    expect(await page.$eval('.filter-active', (node) => node.textContent)).toContain('FOSS')

    await page.locator('.filter-search input').fill('no-such-entry')
    await page.waitForFunction(() => document.querySelector('.filter-count')?.textContent?.startsWith('0 of '))
    await page.locator('.filter-empty button').click()
    await waitForAllEntries()
    expect(await page.$eval('#dns-network-filtering', (node) => (node as HTMLElement).hidden)).toBe(false)

    await page.locator('.VPSidebar a[href$="/apps-and-modules/system"]').click()
    await page.waitForFunction(() => location.pathname.endsWith('/apps-and-modules/system'))
    // VitePress keeps the outgoing page mounted until the destination chunk loads.
    // Wait for system-only content so fill() cannot type into the old page's input.
    await page.waitForSelector('#vbmeta-mods')
    await waitForAllEntries()
    await page.locator('.filter-search input').fill('VBMeta Disguiser')
    await page.waitForFunction(() => document.querySelector('.filter-count')?.textContent?.startsWith('1 of '))
    expect(await page.$eval('#vbmeta-mods', (node) => (node as HTMLElement).hidden)).toBe(false)
    expect(await page.$eval('#system-ui-framework', (node) => (node as HTMLElement).hidden)).toBe(true)
  })
})

describe('WebMCP', () => {
  test('registers tools and executes search, list, read, validation and navigation', async () => {
    await page.setCacheEnabled(false)
    await page.setBypassServiceWorker(true)
    await page.evaluateOnNewDocument(() => {
      const state: Window['mcpTest'] = { tools: {}, signals: [], settled: false }
      window.mcpTest = state
      Object.defineProperty(document, 'modelContext', {
        configurable: true,
        value: {
          async registerTool(tool: ModelTool, { signal }: { signal: AbortSignal }) {
            state.tools[tool.name] = tool
            state.signals.push(signal)
          },
          waitForToolsUntil(promise: Promise<unknown>) {
            void promise.then(() => { state.settled = true })
          }
        }
      })
    })
    await page.goto(baseURL)
    await page.waitForFunction(() => Object.keys(window.mcpTest.tools).length === 4 && window.mcpTest.settled)

    const result = await page.evaluate(async () => {
      const tools = window.mcpTest.tools
      const root = location.pathname
      const context = { signal: new AbortController().signal }
      return {
        names: Object.keys(tools),
        search: await tools.search_site.execute({ query: 'AdAway' }, context),
        invalid: await tools.search_site.execute({ query: 'AdAway', maxResults: null }, context),
        pages: await tools.list_pages.execute({}, context),
        markdown: await tools.get_page.execute({ url: `${root}rooting-guides.md#quick-navigation` }, context),
        route: await tools.get_page.execute({ url: `${root}rooting-guides/` }, context),
        missing: await tools.get_page.execute({ url: 'https://example.org/unknown' }, context)
      }
    })

    expect(result.names).toEqual(['search_site', 'list_pages', 'get_page', 'navigate_to_page'])
    expect('results' in result.search && result.search.results.some((item) => item.title.includes('AdAway'))).toBe(true)
    expect(result.invalid).toEqual({ error: { code: 'INVALID_INPUT', message: 'Provide an integer maxResults from 1 to 10.' } })
    expect('pages' in result.pages && result.pages.pages.length > 0).toBe(true)
    expect('pages' in result.pages && result.pages.pages.some((item) => ['/404', '/count'].includes(item.route.replace(new URL(baseURL).pathname.slice(0, -1), '')))).toBe(false)
    expect('markdown' in result.markdown && result.markdown.markdown.length > 0).toBe(true)
    expect(result.route).toEqual(result.markdown)
    expect(result.missing).toEqual({ error: { code: 'PAGE_NOT_FOUND', message: 'Page not found. Use a URL from list_pages.' } })

    const navigation = await page.evaluate(async () => window.mcpTest.tools.navigate_to_page.execute({ url: `${location.pathname}rooting-guides.md#quick-navigation` }, { signal: new AbortController().signal }))
    const target = new URL('rooting-guides/#quick-navigation', baseURL)
    expect(navigation).toEqual({ navigatedTo: target.pathname + target.hash })
    expect(new URL(page.url()).pathname).toBe(target.pathname)
    expect(new URL(page.url()).hash).toBe(target.hash)
    expect(await page.evaluate(() => !!document.getElementById('quick-navigation'))).toBe(true)

    expect(await page.evaluate(() => {
      const root = document.querySelector('#app') as HTMLElement & { __vue_app__?: { unmount(): void } }
      root.__vue_app__?.unmount()
      return window.mcpTest.signals.length === 4 && window.mcpTest.signals.every((signal) => signal.aborted)
    })).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// PWA: offline-first runtime caching and prompt-based updates.
// ---------------------------------------------------------------------------

/** Wait until the service worker is active and controlling the page. */
async function waitForSw(page: Page) {
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, { timeout: 10_000 })
}

/** Load a page twice: the first load installs the SW, the second is cached. */
async function loadAndCache(page: Page, url: string) {
  await page.goto(url)
  await waitForSw(page)
  await page.goto(url)
  await waitForSw(page)
}

async function cacheHas(page: Page, url: string): Promise<boolean> {
  return page.evaluate((u) => caches.match(u).then((r) => !!r), url)
}

async function waitForCache(page: Page, url: string) {
  await page.waitForFunction((u) => caches.match(u).then((r) => !!r), { timeout: 10_000 }, url)
}

describe('PWA caching', () => {
  test('a fresh install does not precache application resources', async () => {
    await page.goto(baseURL)
    await waitForSw(page)
    // Give any (non-existent) precache a moment to settle, then inspect caches.
    await Bun.sleep(300)
    const keys = await page.evaluate(() => caches.keys())
    // No workbox precache cache is created, and no cache holds unrequested assets.
    expect(keys.some((k) => /precache/i.test(k))).toBe(false)
    // The served worker never calls precacheAndRoute.
    const sw = await fetch(`${baseURL}sw.js`).then((r) => r.text())
    expect(sw).not.toContain('precacheAndRoute')
    expect(sw).not.toContain('__WB_MANIFEST')
  })

  test('a page is cached only after being requested', async () => {
    await loadAndCache(page, baseURL)
    await waitForCache(page, new URL('/', baseURL).href)
    // An unvisited page is not in the cache.
    const unvisited = new URL('rooting-guides/', baseURL).href
    await Bun.sleep(200)
    expect(await cacheHas(page, unvisited)).toBe(false)
  })

  test('requested CSS and JavaScript are cached on demand', async () => {
    await loadAndCache(page, baseURL)
    const assets = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLLinkElement | HTMLScriptElement>('link[rel="stylesheet"], script[src]'))
        .map((el) => el.getAttribute('href') ?? el.getAttribute('src'))
        .filter(Boolean) as string[]
    )
    expect(assets.length).toBeGreaterThan(0)
    for (const href of assets) {
      await waitForCache(page, new URL(href, baseURL).href)
    }
    const keys = await page.evaluate(() => caches.keys())
    expect(keys.some((k) => k.startsWith('aar-assets-'))).toBe(true)
  })

  test('a visited page loads from cache while offline', async () => {
    await loadAndCache(page, baseURL)
    await page.setOfflineMode(true)
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.VPContent', { timeout: 10_000 })
    expect(await page.evaluate(() => document.querySelector('.VPContent') !== null)).toBe(true)
  })

  test('an unvisited page does not work offline', async () => {
    // Navigate to the site first so the Cache Storage API is available
    // (it is undefined on about:blank). Service-worker caches are
    // origin-scoped and persist across browser contexts, so clear them to
    // guarantee the target page was never visited.
    await page.goto(baseURL, { waitUntil: 'domcontentloaded' })
    await page.evaluate(async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((k) => k.startsWith('aar-')).map((k) => caches.delete(k)))
    })
    const unvisited = new URL('troubleshooting/', baseURL).href
    await page.setOfflineMode(true)
    // The navigation to an unvisited page fails offline (no cached HTML),
    // so the page stays on its previous URL rather than rendering new content.
    await page.goto(unvisited, { waitUntil: 'domcontentloaded' }).catch(() => {})
    await Bun.sleep(300)
    expect(page.url()).not.toContain('/troubleshooting/')
  })

  test('cached entries use the 30-minute maximum age, except images at 7 days', async () => {
    const sw = await fetch(`${baseURL}sw.js`).then((r) => r.text())
    // The general runtime caches use a 30-minute maximum age with quota purge.
    expect(sw).toContain('1800')
    expect(sw).toContain('purgeOnQuotaError')
    // Images are retained for 7 days (matching the /images/* _headers rule).
    expect(sw).toContain('604800')
    // No longer-lived policies (1 year / 60 days) remain.
    expect(sw).not.toMatch(/31536000|2592000/)
  })

  test('unsuccessful responses do not poison the cache', async () => {
    await loadAndCache(page, baseURL)
    const missing = new URL('/assets/definitely-not-a-real-asset.js', baseURL).href
    const response = await page.evaluate((u) => fetch(u).then((r) => r.status), missing)
    expect(response).toBe(404)
    await Bun.sleep(200)
    expect(await cacheHas(page, missing)).toBe(false)
  })
})

describe('PWA updates', () => {
  /** Path to the served service-worker script (built into dist). */
  const SW_PATH = new URL('../docs/.vitepress/dist/sw.js', import.meta.url)

  /**
   * Reset all service-worker state so each update test starts from a clean
   * install of the original worker. SW registrations and caches are
   * origin-scoped and persist across browser contexts, so they must be
   * explicitly cleared between tests. Navigates to the site first because
   * the Service Worker and Cache Storage APIs are undefined on about:blank,
   * then to about:blank to force a full reload so the SW re-registers with
   * the original script.
   */
  async function resetSw(page: Page) {
    await page.goto(baseURL, { waitUntil: 'domcontentloaded' })
    await page.evaluate(async () => {
      const regs = await navigator.serviceWorker.getRegistrations()
      await Promise.all(regs.map((r) => r.unregister()))
      const keys = await caches.keys()
      await Promise.all(keys.filter((k) => k.startsWith('aar-')).map((k) => caches.delete(k)))
    })
    // Force a full reload so the SW re-registers with the original script.
    await page.goto('about:blank')
    await loadAndCache(page, baseURL)
  }

  /** Read the current build version from the live navigation cache name. */
  async function currentVersion(page: Page): Promise<string> {
    const keys = await page.evaluate(() => caches.keys())
    const nav = keys.find((k) => k.startsWith('aar-nav-'))
    if (!nav) throw new Error('No aar-nav-* cache found to read the build version')
    return nav.slice('aar-nav-'.length)
  }

  /**
   * Deploy a service-worker script with a different build version to simulate
   * a new deployment. Writes the modified script to disk so the preview server
   * serves it on the next update fetch. Returns a function that restores the
   * original file. The browser fetches sw.js fresh (updateViaCache: 'none' +
   * no-cache headers) so the modified content is picked up.
   */
  async function deployUpdatedSw(page: Page, newVersion: string): Promise<() => Promise<void>> {
    const original = await Bun.file(SW_PATH).text()
    const version = await currentVersion(page)
    const updated = original.split(version).join(newVersion)
    await Bun.write(SW_PATH, updated)
    // Verify the preview server is serving the modified script.
    const served = await fetch(`${baseURL}sw.js`).then((r) => r.text())
    if (!served.includes(newVersion)) throw new Error('Preview server did not serve the updated sw.js')
    return async () => {
      await Bun.write(SW_PATH, original)
    }
  }

  /** Wait until the registration has a waiting (installed) worker. */
  async function waitForWaiting(page: Page, timeout = 10_000) {
    await page.waitForFunction(
      () => navigator.serviceWorker.getRegistration().then((r) => !!r?.waiting),
      { timeout }
    )
  }

  test('a new deployment is detected and prompts without auto-reloading', async () => {
    await resetSw(page)
    await page.evaluate(() => { (window as unknown as { __marker: string }).__marker = 'persisted' })
    const restore = await deployUpdatedSw(page, 'local-updated-test')
    try {
      await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()))
      await waitForWaiting(page)
      await page.waitForSelector('.pwa-toast__title', { timeout: 10_000 })
      // The page was not reloaded automatically.
      expect(await page.evaluate(() => (window as unknown as { __marker?: string }).__marker)).toBe('persisted')
    } finally {
      await restore()
    }
  })

  test('dismissing the notification does not activate the waiting worker', async () => {
    await resetSw(page)
    const restore = await deployUpdatedSw(page, 'local-updated-test')
    try {
      await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()))
      await waitForWaiting(page)
      await page.waitForSelector('.pwa-toast__title', { timeout: 10_000 })
      await page.click('.pwa-toast__action--ghost')
      await page.waitForFunction(() => !document.querySelector('.pwa-toast__title'), { timeout: 5_000 })
      const state = await page.evaluate(() =>
        navigator.serviceWorker.getRegistration().then((r) => ({
          waiting: r?.waiting?.state ?? null,
          active: r?.active?.state ?? null
        }))
      )
      expect(state.waiting).toBe('installed')
      expect(state.active).toBe('activated')
    } finally {
      await restore()
    }
  })

  test('refresh now activates the update and reloads exactly once', async () => {
    await resetSw(page)
    // Count page loads across reloads via localStorage.
    await page.evaluateOnNewDocument(() => {
      window.addEventListener('pageshow', () => {
        const c = Number(localStorage.getItem('aar-reloads') ?? '0') + 1
        localStorage.setItem('aar-reloads', String(c))
      })
    })
    const restore = await deployUpdatedSw(page, 'local-updated-test')
    try {
      await page.evaluate(() => { localStorage.setItem('aar-reloads', '0') })
      await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()))
      await waitForWaiting(page)
      await page.waitForSelector('.pwa-toast__title', { timeout: 10_000 })
      await page.click('.pwa-toast__action--primary')
      // Wait for the new worker to take control; the plugin reloads once.
      await page.waitForFunction(
        () => navigator.serviceWorker.controller?.state === 'activated',
        { timeout: 10_000 }
      )
      const reloads = await page.evaluate(() => Number(localStorage.getItem('aar-reloads') ?? '0'))
      expect(reloads).toBe(1)
      // The new worker owns a fresh, versioned cache (fresh HTML, not stale).
      const keys = await page.evaluate(() => caches.keys())
      expect(keys.some((k) => k.startsWith('aar-nav-local-updated-test'))).toBe(true)
    } finally {
      await restore()
    }
  })

  test('activation migrates caches without deleting unrelated browser data', async () => {
    await resetSw(page)
    const oldKeys = await page.evaluate(() => caches.keys())
    expect(oldKeys.some((k) => k.startsWith('aar-'))).toBe(true)
    await page.evaluate(() => localStorage.setItem('aar-keep', 'yes'))
    const restore = await deployUpdatedSw(page, 'local-updated-test')
    try {
      await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()))
      await waitForWaiting(page)
      await page.waitForSelector('.pwa-toast__title', { timeout: 10_000 })
      await page.click('.pwa-toast__action--primary')
      await page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated', { timeout: 10_000 })
      // Unrelated storage survives.
      expect(await page.evaluate(() => localStorage.getItem('aar-keep'))).toBe('yes')
      // The obsolete (old-version) caches are removed.
      const newKeys = await page.evaluate(() => caches.keys())
      for (const key of oldKeys) {
        expect(newKeys).not.toContain(key)
      }
      // The new worker owns a fresh, versioned cache.
      expect(newKeys.some((k) => k.startsWith('aar-nav-local-updated-test'))).toBe(true)
    } finally {
      await restore()
    }
  })

  test('update checks recover after an offline-to-online transition', async () => {
    await resetSw(page)
    const restore = await deployUpdatedSw(page, 'local-updated-test')
    try {
      await page.setOfflineMode(true)
      // A check while offline fails silently and must not surface a prompt.
      await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update())).catch(() => {})
      await Bun.sleep(300)
      expect(await page.$('.pwa-toast__title')).toBeNull()
      await page.setOfflineMode(false)
      // Restoring connectivity triggers a check that detects the waiting worker.
      await waitForWaiting(page)
      await page.waitForSelector('.pwa-toast__title', { timeout: 10_000 })
    } finally {
      await restore()
    }
  })
})
