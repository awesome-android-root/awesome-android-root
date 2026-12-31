import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, setDefaultTimeout, test } from 'bun:test'
import { join } from 'node:path'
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

    // Opening the dialog initializes the engine from the configured base path.
    const engineRequest = page.waitForRequest((request) => /\/pagefind\/pagefind\.js(\?|$)/.test(request.url()), { timeout: 5000 })
    await page.keyboard.down('Control')
    await page.keyboard.press('k')
    await page.keyboard.up('Control')
    await page.waitForFunction(() => document.activeElement?.id === 'aar-search-input')
    expect((await engineRequest).url().startsWith(baseURL)).toBe(true)
    await page.locator('#aar-search-input').fill('AdAway')
    await page.waitForSelector('[role="option"] strong')
    expect(await page.$eval('[role="option"] strong', (node) => node.textContent)).toBe('AdAway')
    expect(await page.$('[role="option"] mark')).not.toBeNull()

    await page.keyboard.press('ArrowUp')
    await page.waitForFunction(() => {
      const options = document.querySelectorAll('[role="option"]')
      return options.length > 0 && options[options.length - 1]?.getAttribute('aria-selected') === 'true'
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

    // Reopening reuses the initialized engine: the exact title "Magisk" is
    // promoted ahead of longer names, capped at the configured result count,
    // and Pagefind itself is never imported twice.
    await page.locator('.aar-search-button').click()
    await page.waitForFunction(() => document.activeElement?.id === 'aar-search-input')
    await page.locator('#aar-search-input').fill('Magisk')
    await page.waitForSelector('[role="option"] strong')
    expect(await page.$eval('[role="option"] strong', (node) => node.textContent)).toBe('Magisk')
    expect(await page.$$eval('[role="option"]', (options) => options.length)).toBe(18)
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => !document.querySelector('dialog')?.open && document.activeElement?.classList.contains('aar-search-button'))
    expect(requests.filter((url) => /\/pagefind\/pagefind\.js(\?|$)/.test(url))).toHaveLength(1)
  })

  test('returns documentation matches from troubleshooting', async () => {
    await page.goto(baseURL)
    await page.locator('.aar-search-button').click()
    await page.waitForFunction(() => document.activeElement?.id === 'aar-search-input')
    await page.locator('#aar-search-input').fill('Bootloop')
    await page.waitForFunction(() => {
      const options = [...document.querySelectorAll('[role="option"]')]
      return options.length > 0 && options.some((option) => option.getAttribute('href')?.includes('troubleshooting'))
    })
  })

  test('works in a mobile viewport', async () => {
    await page.setViewport({ width: 390, height: 844 })
    await page.goto(baseURL)
    await page.locator('.aar-search-button').click()
    await page.waitForFunction(() => document.activeElement?.id === 'aar-search-input')
    const box = await (await page.$('.aar-search-dialog'))!.boundingBox()
    expect(box!.width).toBeLessThanOrEqual(390)
    await page.locator('#aar-search-input').fill('AdAway')
    await page.waitForSelector('[role="option"] strong')
    expect(await page.$eval('[role="option"] strong', (node) => node.textContent)).toBe('AdAway')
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
    await page.waitForSelector('#webview')
    await waitForAllEntries()
    await page.locator('.filter-search input').fill('AnyWebView')
    await page.waitForFunction(() => document.querySelector('.filter-count')?.textContent?.startsWith('1 of '))
    expect(await page.$eval('#webview', (node) => (node as HTMLElement).hidden)).toBe(false)
    expect(await page.$eval('#system-ui-framework', (node) => (node as HTMLElement).hidden)).toBe(true)
  })
})

describe('navbar', () => {
  test('spaces the three mobile controls evenly and keeps 44px targets', async () => {
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true })
    await page.goto(new URL('updates/', baseURL).href)
    await page.waitForSelector('.VPNavBarHamburger')

    const cluster = await page.evaluate(() => {
      const box = (selector: string) => {
        const rect = document.querySelector(selector)?.getBoundingClientRect()
        return rect ? { x: rect.x, width: rect.width, right: rect.right, centerY: rect.y + rect.height / 2 } : null
      }
      return {
        viewport: window.innerWidth,
        search: box('.aar-search-button'),
        theme: box('.theme-toggle'),
        menu: box('.VPNavBarHamburger')
      }
    })

    const { search, theme, menu, viewport } = cluster
    expect(search).not.toBeNull()
    expect(theme).not.toBeNull()
    expect(menu).not.toBeNull()
    if (!search || !theme || !menu) return

    // Each control is a full-size target, not a bare icon.
    for (const control of [search, theme, menu]) expect(control.width).toBeGreaterThanOrEqual(44)
    // One line, one rhythm: the two gaps are equal, and the last control keeps
    // the wrapper's 8px inset from the edge. Before the fix the search and theme
    // controls sat 20px apart while the theme toggle touched the menu button.
    expect(theme.x - search.right).toBeCloseTo(menu.x - theme.right, 0)
    expect(theme.x - search.right).toBeGreaterThanOrEqual(6)
    expect(viewport - menu.right).toBeCloseTo(8, 0)
    expect(theme.centerY).toBeCloseTo(search.centerY, 0)
    expect(menu.centerY).toBeCloseTo(search.centerY, 0)
  })
})

describe('home', () => {
  test('keeps the three hero actions on one line and the sponsor card full width', async () => {
    await page.setViewport({ width: 1440, height: 900 })
    await page.goto(baseURL)
    await page.waitForSelector('.sponsor-card')

    const hero = await page.evaluate(() => {
      const actions = [...document.querySelectorAll('.VPHero .actions .VPButton')]
      return {
        links: actions.map((action) => ({
          text: action.textContent?.trim() ?? '',
          href: action.getAttribute('href') ?? ''
        })),
        // Distinct rounded tops: 1 means one row, more means a wrapped row.
        rows: new Set(actions.map((action) => Math.round(action.getBoundingClientRect().top))).size
      }
    })
    // The updates page is reachable from the hero, not only from the nav bar.
    expect(hero.links.map(({ href }) => href)).toEqual([
      `${base}apps-and-modules/`,
      `${base}rooting-guides/`,
      `${base}updates/`
    ])
    expect(hero.links[2]?.text).toBe('Updates')
    expect(hero.rows).toBe(1)

    const sponsor = await page.evaluate(() => {
      const card = document.querySelector('.sponsor-card')
      const section = document.querySelector('.sponsor-spotlight')
      if (!card || !section) return null
      return {
        href: card.getAttribute('href') ?? '',
        label: card.textContent?.replace(/\s+/g, ' ').trim() ?? '',
        // 1 means the card fills its section instead of floating as a small logo.
        fill: card.getBoundingClientRect().width / section.getBoundingClientRect().width,
        logo: card.querySelector('.sponsor-logo img')?.getAttribute('src') ?? '',
        chip: card.querySelector('.entry-chip')?.textContent?.trim() ?? ''
      }
    })
    expect(sponsor).not.toBeNull()
    if (!sponsor) return
    expect(sponsor.fill).toBe(1)
    expect(sponsor.href).toMatch(/^https:\/\/addy\.io/)
    expect(sponsor.logo).toBe('/images/addy-logo.svg')
    expect(sponsor.chip).toBe('Sponsor')
    expect(sponsor.label).toContain('addy.io')
    expect(sponsor.label).toContain('Visit')
  })
})

describe('updates', () => {
  /** Visible posts and the count the component reports for them. */
  const state = () => page.evaluate(() => ({
    visible: document.querySelectorAll('.updates-item').length,
    pressed: document.querySelector('.updates-tags [aria-pressed="true"]')?.textContent?.trim(),
    count: document.querySelector('.updates-count')?.textContent?.trim(),
    search: location.search,
    historyLength: history.length
  }))

  test('filters the list, keeps the selection in the URL and restores it on load', async () => {
    await page.setViewport({ width: 1440, height: 900 })
    await page.goto(new URL('updates/', baseURL).href)
    await page.waitForSelector('.updates-item')

    // The page carries the same chrome as every other doc page (sidebar plus an
    // outline built from its sections) and its own subscription buttons, rather
    // than the bare, unstyled index it shipped with.
    const chrome = await page.evaluate(() => ({
      sidebar: Boolean(document.querySelector('.VPSidebar')),
      outline: [...document.querySelectorAll('.VPDocAsideOutline .outline-link')].map((link) => link.textContent?.trim()),
      feeds: [...document.querySelectorAll('.updates-feeds .updates-feed')].map((link) => link.getAttribute('href'))
    }))
    expect(chrome.sidebar).toBe(true)
    expect(chrome.outline).toEqual(['Subscribe', 'All updates'])
    expect(chrome.feeds).toEqual([`${base}updates/feed.xml`, `${base}updates/atom.xml`, `${base}updates/feed.json`])

    const initial = await state()
    // The server-rendered HTML already lists every post, so nothing waits on JS.
    expect(initial.count).toBe(`${initial.visible} ${initial.visible === 1 ? 'update' : 'updates'}`)
    expect(initial.pressed).toBe('All')
    expect(initial.search).toBe('')

    const chips = await page.$$eval('.updates-tags button', (buttons) => buttons.map((button) => ({
      label: button.textContent?.trim() ?? '',
      pressed: button.getAttribute('aria-pressed')
    })))
    expect(chips[0]).toEqual({ label: 'All', pressed: 'true' })
    const tag = chips[1]
    expect(tag?.pressed).toBe('false')

    await page.locator('.updates-tags button:nth-child(2)').click()
    await page.waitForFunction(() => location.search.includes('tag='))
    const filtered = await state()
    expect(filtered.pressed).toBe(tag?.label)
    expect(filtered.count).toBe(`${filtered.visible} ${filtered.visible === 1 ? 'update' : 'updates'}`)
    const slug = new URL(page.url()).searchParams.get('tag') ?? ''
    expect(slug).toMatch(/^[a-z0-9-]+$/)
    // Only posts that carry the tag stay listed, and each one shows it.
    expect(await page.$$eval('.updates-item', (items, wanted) => items.every((item) =>
      [...item.querySelectorAll('.updates-item-tags button')].some((button) => (button.textContent ?? '').trim() === wanted)
    ), tag?.label)).toBe(true)
    // A filter replaces the history entry, so Back leaves the page instead of stepping through filters.
    expect(filtered.historyLength).toBe(initial.historyLength)

    // A shared link with the tag restores the filtered view.
    await page.goto(new URL(`updates/?tag=${slug}`, baseURL).href)
    await page.waitForFunction(() => document.querySelector('.updates-tags [aria-pressed="true"]')?.textContent?.trim() !== 'All')
    expect((await state()).pressed).toBe(tag?.label)

    // An unknown tag is ignored rather than showing an empty list.
    await page.goto(new URL('updates/?tag=no-such-tag', baseURL).href)
    await page.waitForSelector('.updates-item')
    await page.waitForFunction(() => location.search === '')
    const fallback = await state()
    expect(fallback.pressed).toBe('All')
    expect(fallback.visible).toBe(initial.visible)
  })

  test('serves discoverable RSS, Atom and JSON feeds that match the page', async () => {
    await page.goto(new URL('updates/', baseURL).href)
    await page.waitForSelector('.updates-item')

    const alternates = await page.$$eval('head link[rel="alternate"]', (links) => links.map((link) => ({
      type: link.getAttribute('type'),
      href: link.getAttribute('href')
    })))
    expect(alternates.filter(({ type }) => type?.includes('xml') || type?.includes('json'))).toEqual(expect.arrayContaining([
      expect.objectContaining({ type: 'application/rss+xml', href: `${base}updates/feed.xml` }),
      expect.objectContaining({ type: 'application/atom+xml', href: `${base}updates/atom.xml` }),
      expect.objectContaining({ type: 'application/feed+json', href: `${base}updates/feed.json` })
    ]))

    const rss = await fetch(new URL('updates/feed.xml', baseURL))
    expect(rss.ok).toBe(true)
    const rssText = await rss.text()
    expect(rssText).toStartWith('<?xml')
    expect(rssText).toContain('<rss')
    expect(rssText).toContain('version="2.0"')

    const json = await fetch(new URL('updates/feed.json', baseURL))
    expect(json.ok).toBe(true)
    const feed = await json.json() as { items: { title: string; url: string }[] }
    // The feed lists the same posts the page does, newest first.
    const titles = await page.$$eval('.updates-item h2', (headings) => headings.map((heading) => heading.textContent?.trim()))
    expect(feed.items.map((item) => item.title)).toEqual(titles)
    // Feed links are absolute canonical URLs, built with the same base as the site.
    for (const item of feed.items) expect(item.url).toStartWith(`https://awesome-android-root.xyz${base}updates/`)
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
        search: await tools.search_site!.execute({ query: 'AdAway' }, context),
        invalid: await tools.search_site!.execute({ query: 'AdAway', maxResults: null }, context),
        pages: await tools.list_pages!.execute({}, context),
        markdown: await tools.get_page!.execute({ url: `${root}rooting-guides.md#quick-navigation` }, context),
        route: await tools.get_page!.execute({ url: `${root}rooting-guides/` }, context),
        missing: await tools.get_page!.execute({ url: 'https://example.org/unknown' }, context)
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

    const navigation = await page.evaluate(async () => window.mcpTest.tools.navigate_to_page!.execute({ url: `${location.pathname}rooting-guides.md#quick-navigation` }, { signal: new AbortController().signal }))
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

describe('accessibility', () => {
  test('axe reports no critical violations on representative pages', async () => {
    // Three goto+axe rounds exceed the suite's 30s test timeout on CI
    // runners; the per-test timeout below (180s) is the real budget.
    page.setDefaultTimeout(30_000)
    const axePath = join(import.meta.dir, '..', 'node_modules', 'axe-core', 'axe.min.js')
    const critical: string[] = []
    const serious: string[] = []
    for (const route of ['', 'apps-and-modules/ad-blocking', 'faqs']) {
      await page.goto(new URL(route, baseURL).href)
      // The home layout has no <main> landmark; .VPContent wraps every page.
      await page.waitForSelector('.VPContent', { visible: true })
      await page.addScriptTag({ path: axePath })
      const violations = await page.evaluate(async () => {
        const axe = (window as unknown as {
          axe: {
            run: (context: Document, options: { resultTypes: string[]; rules: Record<string, { enabled: boolean }> }) => Promise<{
              violations: { id: string; impact?: string | null; nodes: unknown[] }[]
            }>
          }
        }).axe
        // color-contrast is serious-only here (not gated) and by far the
        // slowest rule on entry-dense pages; skip it rather than time out.
        const result = await axe.run(document, { resultTypes: ['violations'], rules: { 'color-contrast': { enabled: false } } })
        return result.violations.map((violation) => ({
          id: violation.id,
          impact: violation.impact ?? 'unknown',
          nodes: violation.nodes.length
        }))
      })
      console.log(`axe done ${route || '/'}: ${violations.length} violation(s)`)
      for (const violation of violations) {
        const line = `${route || '/'}: ${violation.id} (${violation.impact}, ${violation.nodes} node${violation.nodes === 1 ? '' : 's'})`
        if (violation.impact === 'critical') critical.push(line)
        else if (violation.impact === 'serious') serious.push(line)
      }
    }
    // Serious violations (mostly contrast in the upstream theme) are printed
    // so they stay visible, but only critical ones gate for now; tighten this
    // once the serious list is empty.
    if (serious.length > 0) console.warn(`axe serious violations:\n${serious.join('\n')}`)
    for (const line of critical) console.log(`::error::axe critical violation: ${line}`)
    for (const line of serious) console.log(`::warning::axe serious violation: ${line}`)
    expect(critical).toEqual([])
  }, 180_000)
})
