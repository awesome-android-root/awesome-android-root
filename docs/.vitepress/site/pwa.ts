import type { UserConfig } from 'vitepress'
// Loads the `pwa` option that @vite-pwa/vitepress adds to VitePress's UserConfig.
import type {} from '@vite-pwa/vitepress'

/**
 * Offline-first, runtime-only PWA caching.
 *
 * The service worker is built with the `buildSW` strategy from a custom
 * TypeScript source (`docs/.vitepress/sw.ts`). There is **no precaching**:
 * `injectionPoint` is disabled and `globPatterns` is empty, so the generated
 * `sw.js` precache manifest contains zero application resources. Resources are
 * cached only when the browser actually requests them.
 *
 * A unique build identifier (Cloudflare Pages commit SHA, GitHub SHA, or a git
 * fallback) and the configured `SITE_BASE` are injected into the service worker
 * via Vite's `define`. Because the identifier changes on every deployment, the
 * generated `sw.js` changes even when only page content changes — so the browser
 * detects the new deployment without relying on a precache manifest.
 *
 * Updates are prompt-based: `registerType: 'prompt'` and the `PwaReload` theme
 * component registers the worker via `useRegisterSW` and asks the user before
 * refreshing. `injectRegister` is disabled so registration happens exactly once,
 * in the component.
 */

/** Build identifier embedded in the service worker so deployments are detected. */
function resolveBuildVersion(): string {
  const env = process.env
  const fromEnv =
    env.CF_PAGES_COMMIT_SHA || env.GITHUB_SHA || env.COMMIT_SHA || env.GIT_COMMIT
  if (fromEnv) return fromEnv

  try {
    const result = Bun.spawnSync(['git', 'rev-parse', 'HEAD'], {
      cwd: process.cwd(),
      stdout: 'pipe',
      stderr: 'ignore'
    })
    const sha = result.stdout.toString().trim()
    if (sha) return sha
  } catch {
    // fall through to the local fallback
  }

  return `local-${Date.now()}`
}

export const pwa: NonNullable<UserConfig['pwa']> = {
  strategies: 'buildSW',
  registerType: 'prompt',

  buildSW: {
    // Custom TypeScript service worker. Resolved relative to the VitePress
    // source root (`docs/`). Bundled with Vite; `define` values below are
    // substituted at build time.
    swSrc: '.vitepress/sw.ts',
    // Required by the buildSW validator; unused for the manifest because
    // `injectionPoint` is disabled (no precaching).
    globDirectory: 'docs/.vitepress/dist',
    // Explicitly empty: no application asset is ever added to a precache manifest.
    globPatterns: [],
    // Disable manifest injection entirely — the custom worker does its own
    // on-demand runtime caching and never calls precacheAndRoute.
    injectionPoint: false,

    define: {
      // Embedded literally into sw.js; changes on every deployment.
      __AAR_BUILD_VERSION__: JSON.stringify(resolveBuildVersion()),
      // Embedded so asset URL matching works for non-root SITE_BASE deployments.
      __AAR_BASE__: JSON.stringify(process.env.SITE_BASE || '/')
    }
  },

  // The PwaReload component registers the worker via `useRegisterSW`, so the
  // plugin must not inject its own registration script (avoids double
  // registration).
  injectRegister: false,

  // Always revalidate sw.js against the network so a new deployment is detected
  // promptly. The _headers file also disables HTTP caching for sw.js.
  updateViaCache: 'none',

  manifest: false,

  devOptions: {
    enabled: process.env.NODE_ENV === 'development',
    suppressWarnings: true,
    type: 'module'
  },

  minify: true,
}
