/**
 * Awesome Android Root — offline-first runtime caching service worker.
 *
 * Built with the `buildSW` strategy from @vite-pwa/vitepress. There is **no
 * precaching**: nothing is cached until the browser actually requests it, and
 * no application asset is added to a precache manifest. The Workbox runtime
 * is bundled from the imports below and the build identifier + site base are
 * injected at build time via Vite's `define` (see `docs/.vitepress/site/pwa.ts`).
 *
 * Lifecycle:
 *  - `install`   : registers runtime routes. Never calls `skipWaiting()` so a
 *                  new deployment stays in the "waiting" phase until the user
 *                  explicitly accepts the update.
 *  - `activate`  : deletes obsolete application-owned caches (legacy names and
 *                  caches from previous build versions) without touching any
 *                  unrelated browser data.
 *  - `message`   : honours a `SKIP_WAITING` message so the page-side
 *                  `updateServiceWorker()` can activate the waiting worker.
 */

// Injected by Vite `define` in `docs/.vitepress/site/pwa.ts`.
declare const __AAR_BUILD_VERSION__: string
declare const __AAR_BASE__: string

import { clientsClaim } from '@vite-pwa/workbox-swkit/core'
import { CacheableResponsePlugin } from '@vite-pwa/workbox-swkit/cacheable-response'
import { ExpirationPlugin } from '@vite-pwa/workbox-swkit/expiration'
import { registerRoute } from '@vite-pwa/workbox-swkit/routing'
import { CacheFirst, StaleWhileRevalidate } from '@vite-pwa/workbox-swkit/strategies'

/** Every retained runtime cache lives for at most 30 minutes. */
const MAX_AGE_SECONDS = 1800

/** Rendered images are cached for 7 days (matches the `/images/*` _headers rule). */
const IMAGES_MAX_AGE_SECONDS = 7 * 24 * 60 * 60

const BUILD_VERSION: string = __AAR_BUILD_VERSION__
const BASE: string = __AAR_BASE__

/**
 * Cache names are versioned with the build identifier. A new deployment gets
 * a fresh set of caches, so a freshly activated worker never serves stale
 * HTML or assets from the previous version, and obsolete caches are cleaned up
 * on activation (see the `activate` handler below).
 */
const cacheName = (name: string): string => `aar-${name}-${BUILD_VERSION}`

const NAV_CACHE = cacheName('nav')
const ASSETS_CACHE = cacheName('assets')
const IMAGES_CACHE = cacheName('images')
const BADGES_CACHE = cacheName('badges')
const PAGE_INDEX_CACHE = cacheName('page-index')

/** The set of caches this build owns. Used to scope activation cleanup. */
const CURRENT_CACHES: ReadonlySet<string> = new Set([
  NAV_CACHE,
  ASSETS_CACHE,
  IMAGES_CACHE,
  BADGES_CACHE,
  PAGE_INDEX_CACHE
])

/**
 * `${base}assets/` for the configured `SITE_BASE`, e.g. `/assets/` for a root
 * deployment or `/aar/assets/` for a sub-path deployment.
 */
const ASSETS_PREFIX = `${BASE.replace(/\/$/, '')}/assets/`

/** Rejects Markdown content-negotiation requests so they are never cached. */
function isMarkdownRequest(request: Request): boolean {
  const accept = request.headers.get('accept') ?? ''
  return accept.split(',').some((range) => range.trim().toLowerCase().startsWith('text/markdown'))
}

/** Shared successful-response validation (status 0 covers opaque responses). */
function successfulResponse(): CacheableResponsePlugin {
  return new CacheableResponsePlugin({ statuses: [0, 200] })
}

/**
 * Navigation documents (same-origin HTML). Stale-While-Revalidate serves a
 * cached copy immediately for offline access and revalidates in the background
 * when online. Because cache names are build-versioned, a freshly activated
 * worker starts with an empty navigation cache and fetches fresh HTML.
 */
registerRoute(
  ({ request, sameOrigin }) =>
    sameOrigin && request.mode === 'navigate' && !isMarkdownRequest(request),
  new StaleWhileRevalidate({
    cacheName: NAV_CACHE,
    plugins: [
      successfulResponse(),
      new ExpirationPlugin({
        maxEntries: 60,
        maxAgeSeconds: MAX_AGE_SECONDS,
        purgeOnQuotaError: true
      })
    ]
  })
)

/**
 * VitePress content-hashed CSS/JS bundles. The filenames are immutable and a
 * new build emits new URLs, so CacheFirst gives instant offline access without
 * risking stale content; the 30-minute expiration only cleans up old entries.
 */
registerRoute(
  ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith(ASSETS_PREFIX),
  new CacheFirst({
    cacheName: ASSETS_CACHE,
    plugins: [
      successfulResponse(),
      new ExpirationPlugin({
        maxEntries: 200,
        maxAgeSeconds: MAX_AGE_SECONDS,
        purgeOnQuotaError: true
      })
    ]
  })
)

/**
 * Same-origin images a page actually renders. Social/structured-data images
 * (`/images/og.*`, `/images/logo.png`) are excluded — they are never rendered
 * by the app, only referenced by meta tags and JSON-LD.
 *
 * Images are retained for 7 days (matching the `/images/*` `_headers` rule);
 * every other runtime cache still expires after 30 minutes.
 */
registerRoute(
  ({ request, url, sameOrigin }) =>
    sameOrigin &&
    request.destination === 'image' &&
    !/\/images\/(og\/|og\.png$|logo\.png$)/.test(url.pathname),
  new CacheFirst({
    cacheName: IMAGES_CACHE,
    plugins: [
      successfulResponse(),
      new ExpirationPlugin({
        maxEntries: 120,
        maxAgeSeconds: IMAGES_MAX_AGE_SECONDS,
        purgeOnQuotaError: true
      })
    ]
  })
)

/**
 * Live third-party badges (shields.io, GitHub avatars). These responses are
 * opaque, so ExpirationPlugin cannot read their `Date` header to age entries.
 * Key each copy by a fixed 30-minute window so badges are re-fetched at least
 * every 30 minutes; the network request URL is unchanged.
 */
registerRoute(
  ({ url }) =>
    url.origin === 'https://img.shields.io' ||
    url.origin === 'https://avatars.githubusercontent.com',
  new CacheFirst({
    cacheName: BADGES_CACHE,
    plugins: [
      {
        cacheKeyWillBeUsed: async ({ request }) => {
          const key = new URL(request.url)
          key.searchParams.set('sw-window', String(Math.floor(Date.now() / (MAX_AGE_SECONDS * 1000))))
          return key.href
        }
      },
      successfulResponse(),
      new ExpirationPlugin({
        maxEntries: 40,
        maxAgeSeconds: MAX_AGE_SECONDS,
        purgeOnQuotaError: true
      })
    ]
  })
)

/**
 * WebMCP page index (titles and paths only). Regenerated per build, so it is
 * revalidated in the background with a single-entry cache.
 */
registerRoute(
  ({ url, sameOrigin }) => sameOrigin && url.pathname.endsWith('/page-index.json'),
  new StaleWhileRevalidate({
    cacheName: PAGE_INDEX_CACHE,
    plugins: [
      successfulResponse(),
      new ExpirationPlugin({
        maxEntries: 1,
        maxAgeSeconds: MAX_AGE_SECONDS,
        purgeOnQuotaError: true
      })
    ]
  })
)

// Claim existing clients on activation so the page-side `controlling` event
// fires and the confirmed refresh reloads exactly once, after the new worker
// has taken control.
clientsClaim()

/** Typed reference to the service worker global scope. */
const sw = self as unknown as ServiceWorkerGlobalScope

/**
 * Remove obsolete application-owned caches on activation. Only caches whose
 * name starts with the `aar-` namespace are considered; unrelated origin
 * caches, IndexedDB databases and localStorage are never touched.
 */
sw.addEventListener('activate', (event: ExtendableEvent) => {
  event.waitUntil(
    (async () => {
      const names = await sw.caches.keys()
      await Promise.all(
        names
          .filter((name) => name.startsWith('aar-') && !CURRENT_CACHES.has(name))
          .map((name) => sw.caches.delete(name))
      )
    })()
  )
})

/**
 * Activate a waiting worker when the page explicitly accepts the update. The
 * worker is never skipped automatically, so an open page is never reloaded
 * without user confirmation.
 */
sw.addEventListener('message', (event) => {
  const data = (event as ExtendableMessageEvent).data
  if (data && data.type === 'SKIP_WAITING') {
    void sw.skipWaiting()
  }
})
