/// <reference types="@unplugin-pwa/core/vue" />
import { defineComponent, onMounted, onUnmounted, ref } from 'vue'
import { useRegisterSW } from 'virtual:pwa-register/vue'
import './PwaReload.css'

/** How often to proactively check for a new deployment while the app is open. */
const UPDATE_CHECK_INTERVAL = 60 * 60 * 1000 // 1 hour
/** How long the "ready to work offline" toast stays visible. */
const OFFLINE_READY_TIMEOUT = 5000

export default defineComponent(() => {
  const isOffline = ref(false)
  const refreshing = ref(false)
  let offlineReadyTimer: ReturnType<typeof setTimeout> | undefined
  let updateTimer: ReturnType<typeof setInterval> | undefined

  /**
   * Proactively ask the browser to re-fetch `sw.js`. The plugin's Workbox
   * listener on the same registration turns a discovered waiting worker into
   * the `needRefresh` signal, so this complements (not replaces) the browser's
   * own background update checks.
   */
  function checkForUpdate() {
    if (!('serviceWorker' in navigator)) return
    void navigator.serviceWorker
      .getRegistration()
      .then((registration) => (registration ? registration.update() : undefined))
      .catch(() => {
        // Offline or registration failure: the browser retries on its own.
      })
  }

  function updateOnlineStatus() {
    const wasOffline = isOffline.value
    isOffline.value = !navigator.onLine
    // A transition from offline back to online is a natural moment to look for
    // a new deployment that may have been missed while disconnected.
    if (wasOffline && !isOffline.value) checkForUpdate()
  }

  function onVisibilityChange() {
    if (document.visibilityState === 'visible') checkForUpdate()
  }

  function dismissUpdate() {
    // Hides the prompt without activating the waiting worker. The waiting
    // worker stays put and activates on the user's next navigation.
    needRefresh.value = false
  }

  async function refresh() {
    // Guard against repeated clicks while the update lifecycle is running.
    if (refreshing.value) return
    refreshing.value = true
    try {
      // Sends SKIP_WAITING to the waiting worker; the plugin reloads the page
      // from its `controlling` listener once the new worker takes control, so
      // the reload only happens after activation — never prematurely.
      await updateServiceWorker()
    } finally {
      // Reset so a failed activation does not lock the button forever. The
      // plugin guarantees a single reload via its `controlling` listener.
      refreshing.value = false
    }
  }

  function showOfflineReady() {
    offlineReady.value = true
    if (offlineReadyTimer) clearTimeout(offlineReadyTimer)
    offlineReadyTimer = setTimeout(() => {
      offlineReady.value = false
    }, OFFLINE_READY_TIMEOUT)
  }

  // Registers the service worker exactly once and exposes the reactive update
  // lifecycle. `onRegisteredSW` performs the startup update check.
  const { needRefresh, offlineReady, updateServiceWorker } = useRegisterSW({
    immediate: true,
    onRegisteredSW: () => checkForUpdate(),
    onOfflineReady: showOfflineReady
  })

  onMounted(() => {
    updateOnlineStatus()
    window.addEventListener('online', updateOnlineStatus)
    window.addEventListener('offline', updateOnlineStatus)
    window.addEventListener('visibilitychange', onVisibilityChange)
    // Startup check (in addition to the one triggered by onRegisteredSW).
    checkForUpdate()
    updateTimer = setInterval(checkForUpdate, UPDATE_CHECK_INTERVAL)
  })

  onUnmounted(() => {
    window.removeEventListener('online', updateOnlineStatus)
    window.removeEventListener('offline', updateOnlineStatus)
    window.removeEventListener('visibilitychange', onVisibilityChange)
    if (offlineReadyTimer) clearTimeout(offlineReadyTimer)
    if (updateTimer) clearInterval(updateTimer)
  })

  return () => (
    <>
      <div
        class={['pwa-toast', 'pwa-toast--update', { 'pwa-toast--hidden': !needRefresh.value }]}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {needRefresh.value && (
          <div class="pwa-toast__content">
            <svg class="pwa-toast__icon" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M10 3a7 7 0 0 1 6.06 3.5H10a3.5 3.5 0 1 0 0 7h6.06A7 7 0 1 1 10 3zm-.75 3.25v3.19l2.81 2.81-.72.72-2.81-2.81V6.25h-.72z" fill="currentColor" /></svg>
            <div class="pwa-toast__text">
              <span class="pwa-toast__title">New version available</span>
              <span class="pwa-toast__message">
                A newer version of Awesome Android Root is ready. Refresh the page to load the latest version.
              </span>
            </div>
            <div class="pwa-toast__actions">
              <button type="button" class="pwa-toast__action pwa-toast__action--primary" onClick={refresh} disabled={refreshing.value}>
                {refreshing.value ? 'Refreshing…' : 'Refresh now'}
              </button>
              <button type="button" class="pwa-toast__action pwa-toast__action--ghost" onClick={dismissUpdate}>
                Later
              </button>
            </div>
          </div>
        )}
      </div>

      <div
        class={['pwa-toast', 'pwa-toast--ready', { 'pwa-toast--hidden': !offlineReady.value }]}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {offlineReady.value && (
          <div class="pwa-toast__content">
            <svg class="pwa-toast__icon" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm-.5 11.5-3-3 1.4-1.4 1.6 1.6 3.6-3.6 1.4 1.4-5 5z" fill="currentColor" /></svg>
            <span class="pwa-toast__message">Awesome Android Root is ready to work offline.</span>
          </div>
        )}
      </div>

      <div
        class={['pwa-toast', 'pwa-toast--offline', { 'pwa-toast--hidden': !isOffline.value }]}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {isOffline.value && (
          <div class="pwa-toast__content">
            <svg class="pwa-toast__icon" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM9 9V5h2v4H9zm0 4v-2h2v2H9z" fill="currentColor" /></svg>
            <span class="pwa-toast__message">You're offline. Previously visited pages and cached resources may still load.</span>
          </div>
        )}
      </div>
    </>
  )
})
