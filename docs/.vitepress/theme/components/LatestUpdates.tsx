import { defineComponent } from 'vue'
import { withBase } from 'vitepress'
import { data as posts } from '../../../updates/index.data.ts'
import './LatestUpdates.css'

/** Latest updates on the home page. Renders nothing while there are no posts. */
export default defineComponent(() => () => posts.length === 0 ? null : (
  <section class="latest-updates" aria-labelledby="latest-updates-title">
    <div class="latest-updates-head">
      <h2 id="latest-updates-title">Latest updates</h2>
      <a href={withBase('/updates/')}>All updates</a>
      <a href={withBase('/updates/feed.xml')} type="application/rss+xml">RSS</a>
    </div>
    <ul>
      {posts.slice(0, 3).map((post) => (
        <li key={post.url}>
          <time datetime={post.date.slice(0, 10)}>{post.dateLabel}</time>
          <a href={withBase(post.url)}>{post.title}</a>
        </li>
      ))}
    </ul>
  </section>
))
