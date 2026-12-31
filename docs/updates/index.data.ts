/**
 * Published /updates posts for the index page, the homepage section and the
 * post metadata line. Newest first; drafts are already excluded from the build
 * by `srcExclude` and are filtered again here so a dev server that kept a stale
 * config can never list one.
 */
import { createContentLoader } from 'vitepress'
import { isDraft, isUpdatePost, sortUpdates, toUpdatePost, type UpdatePost } from '../.vitepress/shared/updates.ts'

declare const data: UpdatePost[]
export { data }

export default createContentLoader('updates/*.md', {
  transform(raw): UpdatePost[] {
    return sortUpdates(raw
      .filter(({ url }) => isUpdatePost(url))
      .filter(({ frontmatter }) => !isDraft(frontmatter))
      .map(({ url, frontmatter }) => toUpdatePost(url, frontmatter)))
  }
})
