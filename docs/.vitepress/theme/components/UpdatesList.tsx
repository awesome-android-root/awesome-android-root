import { computed, defineComponent, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { filterByTag, tagOptions, tagSlug } from '../../shared/updates.ts'
import { data as posts } from '../../../updates/index.data.ts'
import './UpdatesList.css'

/**
 * Published updates: the tag filter, the result count and the post list.
 * The filter uses the shared .update-tag chip and the count the tabular
 * --type-1 line the directory toolbar uses; the list is one card panel with
 * hairline rows, matching the cards used across the site. The three feed
 * formats live in the page's Subscribe section.
 *
 * The server-rendered HTML always lists every post, so the page works without
 * JavaScript; `?tag=` is read and written after mount, which keeps filtered
 * views shareable.
 *
 * A selection replaces the current history entry, matching the directory
 * filters elsewhere on the site: back and forward move between pages, not
 * between filter steps. `popstate` is still handled, because arriving from a
 * shared `?tag=` link and going back changes the query without a mount.
 */
export default defineComponent(() => {
  const active = ref('')
  const tags = computed(() => tagOptions(posts))
  const visible = computed(() => filterByTag(posts, active.value))

  function restore() {
    const tag = new URLSearchParams(location.search).get('tag')
    const known = tag !== null && tags.value.some((item) => item.slug === tag)
    active.value = known ? tag : ''
    // A stale or misspelled ?tag= is dropped from the address bar instead of
    // leaving the page unfiltered under a filter that does not exist.
    if (tag !== null && !known) select('')
  }

  function select(slug: string) {
    active.value = slug
    const url = new URL(location.href)
    if (slug) url.searchParams.set('tag', slug)
    else url.searchParams.delete('tag')
    history.replaceState(history.state, '', url)
  }

  onMounted(() => {
    restore()
    window.addEventListener('popstate', restore)
  })
  onBeforeUnmount(() => window.removeEventListener('popstate', restore))

  return () => <div class="updates-list">
    {tags.value.length > 0 && <div class="updates-tags" role="group" aria-label="Filter updates by tag">
      <button type="button" class="update-tag" aria-pressed={active.value === ''} onClick={() => select('')}>All</button>
      {tags.value.map((tag) => <button type="button" class="update-tag" key={tag.slug} aria-pressed={active.value === tag.slug} onClick={() => select(tag.slug)}>{tag.label}</button>)}
    </div>}

    <p class="updates-count" role="status" aria-live="polite">
      {visible.value.length} {visible.value.length === 1 ? 'update' : 'updates'}
    </p>

    <ol class="updates-items">
      {visible.value.map((post) => <li key={post.url} class="updates-item">
        <time datetime={post.date.slice(0, 10)}>{post.dateLabel}</time>
        <h2><a href={withBase(post.url)}>{post.title}</a></h2>
        {post.description && <p>{post.description}</p>}
        {post.tags.length > 0 && <ul class="updates-item-tags" aria-label="Tags">
          {post.tags.map((tag) => <li key={tag}>
            <button type="button" class="update-tag" onClick={() => select(tagSlug(tag))}>{tag}</button>
          </li>)}
        </ul>}
      </li>)}
    </ol>
  </div>
})
