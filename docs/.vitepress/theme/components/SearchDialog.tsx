import { computed, defineComponent, Teleport, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useData, useRouter } from 'vitepress'
import { createSearchSession, loadPagefind, resetPagefind } from '../utils/search'
import type { SearchResult } from '../utils/search'
import './SearchDialog.css'

function searchGroup(result: SearchResult): string {
  if (result.url.includes('/apps-and-modules/')) return 'Apps'
  if (result.url.includes('/troubleshooting')) return 'Troubleshooting'
  if (/\/[a-z-]*guides\//.test(result.url)) return 'Guides'
  return 'Resources'
}

function resultCategory(result: SearchResult): string {
  const slug = result.url.replace(/[#?].*$/, '').split('/').filter(Boolean).at(-1) ?? ''
  return slug.replace(/\.html$/, '').replace(/-/g, ' ') || searchGroup(result)
}

export default defineComponent({
  props: { opened: { type: Boolean, required: true } },
  emits: { close: () => true },
  setup(props, { emit }) {
    const { site } = useData()
    const router = useRouter()
    const dialog = ref<HTMLDialogElement>()
    const input = ref<HTMLInputElement>()
    const query = ref('')
    const results = ref<SearchResult[]>([])
    const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
    const selected = ref(-1)
    const session = createSearchSession()
    let timer: ReturnType<typeof setTimeout> | undefined
    let generation = 0

    // Group headings appear once, in the order Pagefind ranked the groups.
    const groupedResults = computed(() => {
      const groups = [...new Set(results.value.map(searchGroup))]
      return groups.flatMap((group) => results.value.filter((result) => searchGroup(result) === group))
    })

    function cancel() {
      generation++
      clearTimeout(timer)
      session.cancel()
    }
    function close() {
      cancel()
      dialog.value?.close()
      emit('close')
    }
    function onNativeClose() {
      // A queued close event may arrive after the user has reopened the dialog.
      if (!dialog.value?.open) { cancel(); emit('close') }
    }

    function scheduleSearch() {
      cancel()
      selected.value = -1
      results.value = []
      if (!query.value.trim()) { status.value = 'idle'; return }
      status.value = 'loading'
      // Warm the index chunks this query needs while the debounce timer runs;
      // Pagefind caches chunks, so the timed search reuses them without new
      // requests. Failures surface from the search itself, with Retry.
      void loadPagefind(site.value.base).then((engine) => engine.preload?.(query.value)).catch(() => {})
      const current = generation
      timer = setTimeout(async () => {
        try {
          const pagefind = await loadPagefind(site.value.base)
          if (current !== generation) return
          const found = await session.run(pagefind, query.value)
          if (found === null || current !== generation) return
          results.value = found
          status.value = 'ready'
        } catch {
          if (current === generation) status.value = 'error'
        }
      }, 180)
    }

    watch(() => props.opened, async (opened) => {
      await nextTick()
      if (opened !== props.opened) return
      if (!opened) { dialog.value?.close(); return }
      dialog.value?.showModal()
      input.value?.focus()
      input.value?.select()
      // Warm the ready-to-search engine on interaction, never the complete
      // corpus. Report failures when a query is submitted, with the Retry state.
      void loadPagefind(site.value.base).catch(() => {})
      if (query.value.trim()) scheduleSearch()
    }, { immediate: true })
    watch(query, scheduleSearch)
    onBeforeUnmount(cancel)

    async function retry() {
      cancel()
      status.value = 'loading'
      await resetPagefind()
      if (props.opened) {
        scheduleSearch()
        input.value?.focus()
      } else status.value = 'idle'
    }

    async function navigate(result: SearchResult) {
      close()
      await router.go(result.url)
    }

    function selectResult(index: number) {
      selected.value = index
      document.getElementById(`search-result-${index}`)?.scrollIntoView({ block: 'nearest' })
    }

    function keyboard(event: KeyboardEvent) {
      if (event.isComposing) return
      const count = groupedResults.value.length
      if (!count) return
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const direction = event.key === 'ArrowDown' ? 1 : -1
        const next = selected.value < 0
          ? (direction === 1 ? 0 : count - 1)
          : (selected.value + direction + count) % count
        selectResult(next)
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault()
        selectResult(event.key === 'Home' ? 0 : count - 1)
      } else if (event.key === 'Enter') {
        // Enter without an arrow selection intentionally opens the first result.
        event.preventDefault()
        const first = groupedResults.value[Math.max(0, selected.value)]
        if (first) void navigate(first)
      }
    }

    function statusMessage() {
      switch (status.value) {
        case 'idle': return 'Search Android root apps, modules and documentation.'
        case 'loading': return 'Searching…'
        case 'error': return <>Search is unavailable. <button type="button" onClick={retry}>Retry</button>. For local search, build the site and use docs:preview.</>
        case 'ready':
          return groupedResults.value.length
            ? `Showing up to ${groupedResults.value.length} top results`
            : `No results for “${query.value}”. Try a shorter name or another spelling.`
      }
    }

    function resultItem(result: SearchResult, index: number) {
      const previous = groupedResults.value[index - 1]
      return (
        <li key={result.url} role="presentation" class={{ 'search-result-selected': selected.value === index }}>
          {(!previous || searchGroup(previous) !== searchGroup(result)) && <span class="search-group-label">{searchGroup(result)}</span>}
          <a id={`search-result-${index}`} href={result.url} role="option" aria-selected={selected.value === index} tabindex={-1}
            onClick={(event) => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
              event.preventDefault()
              void navigate(result)
            }} onFocus={() => { selected.value = index }} onPointerenter={() => { selected.value = index }}>
            <span class="search-category">{resultCategory(result)}</span><strong>{result.meta.title || result.url}</strong>
            {/* Pagefind's excerpt is HTML-escaped by its API, with only mark tags added. */}
            <span class="search-excerpt" innerHTML={result.excerpt} />
          </a>
        </li>
      )
    }

    return () => (
      <Teleport to="body">
        <dialog
          id="aar-search-dialog" ref={dialog} class="aar-search-dialog" aria-label="Search documentation" closedby="any"
          onCancel={() => emit('close')} onClose={onNativeClose}
          onClick={(event) => { if (event.target === dialog.value) close() }}
        >
          <div class="search-panel">
            <search class="search-controls">
              <label for="aar-search-input" class="search-label">Search</label>
              <input
                id="aar-search-input" ref={input} value={query.value}
                onInput={(event) => { if (event.currentTarget instanceof HTMLInputElement) query.value = event.currentTarget.value }}
                type="text" inputmode="search" enterkeyhint="search" placeholder="Search apps, modules and guides"
                autocomplete="off" autofocus role="combobox" aria-autocomplete="list" aria-controls="aar-search-results"
                aria-expanded={groupedResults.value.length > 0} aria-describedby="aar-search-help"
                aria-activedescendant={selected.value >= 0 ? `search-result-${selected.value}` : undefined}
                onKeydown={keyboard}
              />
              {query.value && <button type="button" aria-label="Reset search" onClick={() => { query.value = ''; input.value?.focus() }}>Clear</button>}
              <button type="button" aria-label="Close search" onClick={close}>Esc</button>
            </search>
            <p class="search-status" role="status" aria-live="polite">{statusMessage()}</p>
            <ul id="aar-search-results" role="listbox" aria-label="Search results" hidden={!groupedResults.value.length} aria-busy={status.value === 'loading'}>
              {groupedResults.value.map(resultItem)}
            </ul>
            <footer id="aar-search-help">↑↓ to navigate · Enter to select · Esc to close</footer>
          </div>
        </dialog>
      </Teleport>
    )
  }
})
