import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = fileURLToPath(new URL('../../..', import.meta.url))
let firstPublishedDates: Map<string, Date> | undefined

/** First commit date of every repository file, following renames and copies. */
function loadFirstPublishedDates(): Map<string, Date> {
  const dates = new Map<string, Date>()
  try {
    const output = execFileSync('git', [
      'log', '--reverse', '--format=@@%aI', '--name-status', '-M', '-C', '--find-copies-harder', '--', '.'
    ], {
      cwd: REPO_ROOT,
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 64 * 1024 * 1024
    })
    let date: Date | null = null
    for (const line of output.split('\n')) {
      if (!line) continue
      if (line.startsWith('@@')) {
        const parsed = new Date(line.slice(2))
        date = Number.isNaN(parsed.getTime()) ? null : parsed
        continue
      }
      if (!date) continue
      const [status, first, second] = line.split('\t')
      if (!status) continue
      const moved = status.startsWith('R') || status.startsWith('C')
      const path = moved ? second : first
      if (!path || dates.has(path)) continue
      dates.set(path, (moved && first ? dates.get(first) : undefined) ?? date)
    }
  } catch {
    // Git history is unavailable (shallow clone or source export); dates stay unknown.
  }
  return dates
}

/** First commit date for a page, used as datePublished when no frontmatter date exists. */
export function firstPublishedDate(relativePath: string): Date | null {
  firstPublishedDates ??= loadFirstPublishedDates()
  return firstPublishedDates.get(`docs/${relativePath}`) ?? null
}
