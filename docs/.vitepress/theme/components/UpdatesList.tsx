import { computed, defineComponent, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { filterByTag, tagOptions, tagSlug } from '../../shared/updates.ts'
import { data as posts } from '../../../updates/index.data.ts'
import './UpdatesList.css'

/**
 * Full list of published updates with a tag filter. The server-rendered HTML
 * always lists every post, so the page works without JavaScript; `?tag=` is
 * read and written after mount, which keeps filtered views shareable.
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
    <p class="updates-subscribe">
      <a class="updates-rss" href={withBase('/updates/feed.xml')}>Subscribe via RSS</a>
      <span class="updates-subscribe-alt">
        Also available as <a href={withBase('/updates/atom.xml')}>Atom</a> and <a href={withBase('/updates/feed.json')}>JSON Feed</a>.
      </span>
    </p>

    {tags.value.length > 0 && <div class="updates-tags" role="group" aria-label="Filter updates by tag">
      <button type="button" aria-pressed={active.value === ''} onClick={() => select('')}>All</button>
      {tags.value.map((tag) => <button type="button" key={tag.slug} aria-pressed={active.value === tag.slug} onClick={() => select(tag.slug)}>{tag.label}</button>)}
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
            <button type="button" onClick={() => select(tagSlug(tag))}>{tag}</button>
          </li>)}
        </ul>}
      </li>)}
    </ol>
  </div>
})
