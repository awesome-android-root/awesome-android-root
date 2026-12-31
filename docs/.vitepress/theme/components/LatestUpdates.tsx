import { defineComponent } from 'vue'
import { withBase } from 'vitepress'
import { data as posts } from '../../../updates/index.data.ts'
import './LatestUpdates.css'

/**
 * Latest updates on the home page, as a panel of rows that matches the card
 * surfaces of the sections below it. One section action, `All updates`; the
 * RSS and Atom alternatives live on the updates page, where a reader looks for
 * them. Renders nothing while there are no posts.
 */
export default defineComponent(() => () => posts.length === 0 ? null : (
  <section class="latest-updates" aria-labelledby="latest-updates-title">
    <div class="latest-updates-head">
      <h2 id="latest-updates-title">Latest updates</h2>
      <a class="latest-updates-all" href={withBase('/updates/')}>All updates</a>
    </div>
    <ul class="latest-updates-list">
      {posts.slice(0, 3).map((post) => (
        <li key={post.url}>
          <a href={withBase(post.url)}>
            <time datetime={post.date.slice(0, 10)}>{post.dateLabel}</time>
            <span class="latest-updates-body">
              <span class="latest-updates-title">{post.title}</span>
              {post.description && <span class="latest-updates-text">{post.description}</span>}
            </span>
          </a>
        </li>
      ))}
    </ul>
  </section>
))
