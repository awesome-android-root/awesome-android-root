import { defineComponent } from 'vue'
import { useData, withBase } from 'vitepress'
import { tagSlug } from '../../shared/updates.ts'
import { data as posts } from '../../../updates/index.data.ts'
import './UpdateMeta.css'

/**
 * Date, author and tags above an update post, read from the same data loader
 * as the index so the two can never disagree. Renders nothing on other pages.
 */
export default defineComponent(() => {
  const { page } = useData()
  return () => {
    const path = page.value.relativePath
    if (!path.startsWith('updates/') || path === 'updates/index.md') return null
    const route = `/${path.replace(/\.md$/, '')}`
    const post = posts.find((item) => item.url === route)
    if (!post) return null
    return <p class="update-meta">
      <a href={withBase('/updates/')}>&larr; All updates</a>
      <span aria-hidden="true">·</span>
      <time datetime={post.date.slice(0, 10)}>{post.dateLabel}</time>
      <span aria-hidden="true">·</span>
      <span>{post.author}</span>
      {post.tags.map((tag) => <a
        key={tag}
        class="update-meta-tag"
        href={withBase(`/updates/?tag=${tagSlug(tag)}`)}
        aria-label={`More updates tagged ${tag}`}
      >{tag}</a>)}
    </p>
  }
})
