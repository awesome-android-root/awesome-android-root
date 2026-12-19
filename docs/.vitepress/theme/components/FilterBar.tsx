import { computed, defineComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData, withBase } from 'vitepress'

const FRAMEWORKS = ['Magisk', 'KernelSU', 'APatch', 'LSPosed']
const LICENSES = ['FOSS', 'Proprietary']
const PIN_STORAGE_KEY = 'aar:directory-filters-pinned'

interface Entry { element: HTMLElement; text: string; tags: string[]; license: string }
interface Section { heading: HTMLElement; entries: HTMLElement[] }

export default defineComponent(() => {
  const { page } = useData()
  const query = ref('')
  const frameworks = ref<string[]>([])
  const license = ref('')
  const count = ref(0)
  const total = ref(0)
  const ready = ref(false)
  const dialog = ref<HTMLDialogElement>()
  const dialogOpen = ref(false)
  const pinned = ref(false)
  const activeFilters = computed(() => [...frameworks.value, ...(license.value ? [license.value] : [])])
  const hasFilters = computed(() => !!query.value.trim() || activeFilters.value.length > 0)
  let entries: Entry[] = []
  let sections: Section[] = []
  let restoring = false

  function restore() {
    const params = new URLSearchParams(location.search)
    restoring = true
    query.value = params.get('q') ?? ''
    // URLSearchParams decodes + as a space; accept old comma-separated links too.
    frameworks.value = [...new Set((params.get('framework') ?? '').split(/[\s,]+/).filter((value) => FRAMEWORKS.includes(value)))]
    const savedLicense = params.get('license') ?? ''
    license.value = LICENSES.includes(savedLicense) ? savedLicense : ''
    // Remove the retired filter from links shared before the star was restored.
    if (params.has('featured')) {
      const url = new URL(location.href)
      url.searchParams.delete('featured')
      history.replaceState(history.state, '', url)
    }
    restoring = false
    apply(false)
  }

  function apply(updateUrl = true) {
    const search = query.value.trim().toLowerCase()
    let visible = 0
    for (const entry of entries) {
      entry.element.hidden = !(entry.text.includes(search) &&
        (!frameworks.value.length || frameworks.value.some((tag) => entry.tags.includes(tag))) &&
        (!license.value || entry.license === license.value))
      if (!entry.element.hidden) visible++
    }
    count.value = visible
    for (const section of sections) section.heading.hidden = section.entries.every((entry) => entry.hidden)
    if (updateUrl && !restoring) {
      const url = new URL(location.href)
      for (const key of ['q', 'framework', 'license', 'featured']) url.searchParams.delete(key)
      if (query.value.trim()) url.searchParams.set('q', query.value.trim())
      if (frameworks.value.length) url.searchParams.set('framework', frameworks.value.join(' '))
      if (license.value) url.searchParams.set('license', license.value)
      history.replaceState(history.state, '', url)
    }
  }

  function clear() {
    restoring = true
    query.value = ''
    frameworks.value = []
    license.value = ''
    restoring = false
    apply()
  }

  function removeFilter(value: string) {
    if (frameworks.value.includes(value)) frameworks.value = frameworks.value.filter((item) => item !== value)
    else if (license.value === value) license.value = ''
  }

  async function setupPage() {
    await nextTick()
    entries = [...document.querySelectorAll<HTMLElement>('.vp-doc .directory-entry')].map((element) => ({
      element,
      text: (element.textContent ?? '').toLowerCase(),
      tags: (element.dataset.frameworks ?? '').split(' '),
      license: element.dataset.license ?? ''
    }))
    sections = [...document.querySelectorAll<HTMLElement>('.vp-doc h2, .vp-doc h3, .vp-doc h4')].flatMap((heading) => {
      let sibling = heading.nextElementSibling
      const sectionEntries: HTMLElement[] = []
      while (sibling && !(sibling instanceof HTMLHeadingElement && Number(sibling.tagName[1]) <= Number(heading.tagName[1]))) {
        sectionEntries.push(...sibling.querySelectorAll<HTMLElement>('.directory-entry'))
        sibling = sibling.nextElementSibling
      }
      return sectionEntries.length ? [{ heading, entries: sectionEntries }] : []
    })
    total.value = entries.length
    restore()
    ready.value = true
  }

  watch([query, frameworks, license], () => { if (!restoring) apply() }, { flush: 'sync' })
  watch(() => page.value.relativePath, setupPage)
  watch(pinned, (value) => { try { localStorage.setItem(PIN_STORAGE_KEY, String(value)) } catch { /* Storage is optional. */ } })

  onMounted(() => {
    try { pinned.value = localStorage.getItem(PIN_STORAGE_KEY) === 'true' } catch { /* Pinning still works for this page. */ }
    void setupPage()
    window.addEventListener('popstate', restore)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('popstate', restore)
    for (const entry of entries) entry.element.hidden = false
    for (const { heading } of sections) heading.hidden = false
  })

  function openDialog() {
    dialog.value?.showModal()
    dialogOpen.value = !!dialog.value?.open
  }

  return () => <>
    <p class="directory-legend">Chips show frameworks and licenses. A star marks a recommended entry. <a href={withBase('/apps-and-modules/#glossary')}>Read the glossary</a>.</p>
    <div class={['directory-filter', { 'directory-filter--pinned': pinned.value }]} role="group" aria-label="Filter entries">
      <div class="filter-toolbar">
        <label class="filter-search"><span class="filter-visually-hidden">Filter entries by name or description</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></svg>
          <input type="search" value={query.value} placeholder="Search" onInput={(event) => { query.value = (event.currentTarget as HTMLInputElement).value }} />
        </label>
        <button class="filter-trigger" type="button" aria-haspopup="dialog" aria-controls="directory-filter-dialog" aria-expanded={dialogOpen.value} onClick={openDialog}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg>
          Filters{activeFilters.value.length > 0 && <span class="filter-badge" aria-label={`${activeFilters.value.length} active filters`}>{activeFilters.value.length}</span>}
        </button>
        <button type="button" class={['filter-pin', { 'filter-pin--active': pinned.value }]} aria-pressed={pinned.value} aria-label="Keep filters visible while scrolling" title={pinned.value ? 'Unpin filters' : 'Pin filters while scrolling'} onClick={() => { pinned.value = !pinned.value }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3 21 8l-3 1-3 5v3l-2 2-4-4-5 5 5-5-4-4 2-2h3l5-3z"/></svg>
          {pinned.value ? 'Pinned' : 'Pin'}
        </button>
      </div>
      <div class="filter-meta">
        <p class="filter-count" role="status" aria-live="polite">{!ready.value ? 'Loading filters' : `${count.value} of ${total.value} results`}</p>
        <div class="filter-active">
          {activeFilters.value.map((filter) => (
            <button type="button" class="filter-current" title={`Remove ${filter}`} aria-label={`Remove ${filter} filter`} onClick={() => removeFilter(filter)}>
              {filter}<span aria-hidden="true">×</span>
            </button>
          ))}
        </div>
        {hasFilters.value && <button type="button" class="filter-clear" onClick={clear}>Clear</button>}
      </div>
      {ready.value && total.value > 0 && count.value === 0 && <p class="filter-empty" role="status">No matches. <button type="button" onClick={clear}>Clear filters.</button></p>}
    </div>
    <dialog id="directory-filter-dialog" ref={dialog} class="filter-dialog" closedby="any" aria-labelledby="filter-dialog-title" aria-describedby="filter-dialog-description" onClose={() => { dialogOpen.value = false }} onClick={(event) => { if (event.target === dialog.value) dialog.value?.close() }}>
      <div class="filter-dialog-content">
        <header class="filter-dialog-header"><div><h2 id="filter-dialog-title">Filter entries</h2><p id="filter-dialog-description">Choose the tags that match your setup.</p></div><button type="button" onClick={() => dialog.value?.close()}>Done</button></header>
        <fieldset><legend>Framework <span>Match any</span></legend><div class="filter-options">{FRAMEWORKS.map((framework) => <label class="filter-chip"><input type="checkbox" checked={frameworks.value.includes(framework)} onChange={(event) => { frameworks.value = (event.currentTarget as HTMLInputElement).checked ? [...frameworks.value, framework] : frameworks.value.filter((item) => item !== framework) }} />{framework}</label>)}</div></fieldset>
        <label class="filter-license">License<select value={license.value} onChange={(event) => { license.value = (event.currentTarget as HTMLSelectElement).value }}><option value="">Any license</option><option value="FOSS">FOSS</option><option value="Proprietary">Proprietary</option></select></label>
        <footer class="filter-dialog-footer"><span class="filter-dialog-count" role="status" aria-live="polite">{!ready.value ? 'Loading filters' : `${count.value} of ${total.value} results`}</span><button type="button" disabled={!hasFilters.value} onClick={clear}>Clear filters</button></footer>
      </div>
    </dialog>
  </>
})
