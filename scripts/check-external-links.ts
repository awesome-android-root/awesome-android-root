#!/usr/bin/env bun
/**
 * External link validator for Apps & Modules entries and the rest of `docs/`.
 *
 * The internal checker (`check-links.ts`) deliberately skips external URLs,
 * so link rot in the entries themselves was invisible. This script closes
 * that gap by checking every unique URL over the network, with bounded
 * concurrency, a single HEAD probe with GET fallback, retries on GET for
 * 429/5xx/network errors, and a short-TTL on-disk cache so repeat local runs
 * do not re-hit every URL. Entry URLs come from `parseEntries()` in
 * `app-entries.ts`; other documentation URLs are collected from the
 * Markdown sources by `collectDocUrls()` (`--scope` selects which sets run,
 * default `all`).
 *
 * GitHub repository links are also batch-checked through the GraphQL API,
 * which reports health data the HTTP probe cannot see: a repository that
 * was renamed or transferred (`canonicalUrl` points at the current
 * `owner/name`), archived upstream, or not pushed to for over
 * `STALE_MONTHS` months (the contributing guide's maintenance window).
 * Those results still count as `ok` links, but are listed separately in
 * the report (`renamed`/`archived`/`stale`) so maintainers can update the
 * canonical URL or reconsider the entry. Stargazer counts and the latest
 * release tag ride along in the same fields for the weekly health report.
 *
 * Modes:
 *   (default)   Full audit of every URL in scope. Used by the weekly
 *               scheduled workflow, which reports findings as a GitHub
 *               issue instead of failing a deployment.
 *   --changed   Only URLs added or changed relative to a base ref
 *               (`git diff <base>...HEAD` over the scoped `docs/` paths).
 *               Used on pull requests so a new or edited link is verified
 *               without re-checking the whole tree.
 *
 * Outcomes: `ok` (2xx/3xx), `broken` (definitive 4xx such as 404/410),
 * `blocked` (401/403/429 after retries: the host refuses bots, which alone
 * does not prove the link is dead) and `error` (network/timeout/DNS).
 * The exit code is nonzero when any URL is broken or errored, unless
 * `--report-only` is passed; blocked URLs never fail the run on their own.
 * In `--changed` mode (without `--report-only`) a renamed GitHub
 * repository also fails, so new links use the canonical URL; archived and
 * stale repositories only warn there (and report weekly), because any
 * maintenance edit to an archived entry would otherwise fail forever.
 *
 * When the GitHub metadata lookup itself fails (API error/outage, invalid
 * response, or no token), a repository link still gets its ordinary HTTP
 * probe, but the result is flagged `githubMetadataUnknown` and counted in
 * the report's `githubMetadata` summary: renamed/archived/stale detection
 * did not run for it, so it must never read as verified healthy. Unknown
 * results are not cached, non-`--report-only` runs exit nonzero on them,
 * and the weekly workflow lists them as findings (keeping its tracking
 * issue open) instead of closing clean.
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { parseEntries } from './app-entries.ts'
import type { ParsedFile } from '../docs/.vitepress/shared/entries.ts'
import { mapWithConcurrency } from './concurrency.ts'

const ROOT = resolve(import.meta.dirname, '..')
const DEFAULT_CACHE_FILE = join(ROOT, '.cache', 'external-link-cache.json')
const DEFAULT_CONCURRENCY = 12
const DEFAULT_TIMEOUT_MS = 15_000
const DEFAULT_RETRIES = 2
const DEFAULT_CACHE_TTL_MS = 24 * 60 * 60 * 1000
const MAX_RETRY_DELAY_MS = 5_000
const USER_AGENT = 'awesome-android-root-link-checker (+https://github.com/awesome-android-root/awesome-android-root)'

export interface EntryUrl {
  url: string
  /** `file:line` locations using this URL, for actionable reports. */
  locations: string[]
}

/** Every unique http(s) URL used by an entry, primary and store links alike. */
export function collectEntryUrls(files: readonly ParsedFile[]): EntryUrl[] {
  const byUrl = new Map<string, EntryUrl>()
  for (const { records } of files) {
    for (const record of records) {
      if (record.kind === 'malformed') continue
      for (const raw of new Set(record.links)) {
        let parsed: URL
        try { parsed = new URL(raw) } catch { continue }
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') continue
        const entry = byUrl.get(raw)
        const location = `${record.file}:${record.line}`
        if (entry) { if (!entry.locations.includes(location)) entry.locations.push(location) }
        else byUrl.set(raw, { url: raw, locations: [location] })
      }
    }
  }
  return [...byUrl.values()].toSorted((a, b) => a.url.localeCompare(b.url))
}

/** Merge URL lists by URL, unioning their locations. */
export function mergeEntryUrls(...lists: readonly (readonly EntryUrl[])[]): EntryUrl[] {
  const byUrl = new Map<string, EntryUrl>()
  for (const list of lists) {
    for (const { url, locations } of list) {
      const entry = byUrl.get(url)
      if (entry) {
        for (const location of locations) if (!entry.locations.includes(location)) entry.locations.push(location)
      } else byUrl.set(url, { url, locations: [...locations] })
    }
  }
  return [...byUrl.values()].toSorted((a, b) => a.url.localeCompare(b.url))
}

const DOCS_DIR = join(ROOT, 'docs')
const MARKDOWN_URL_RE = /https?:\/\/[^\s)\]<>"']+/gu
const INLINE_CODE_RE = /`[^`]*`/gu
const FENCE_RE = /^\s*(?:```|~~~)/u

function markdownFiles(dir: string): string[] {
  const files: string[] = []
  let names: string[]
  try { names = readdirSync(dir) } catch { return files }
  for (const name of names.toSorted()) {
    const path = join(dir, name)
    if (statSync(path, { throwIfNoEntry: false })?.isDirectory()) {
      // Category pages are covered by collectEntryUrls with entry locations.
      if (name === 'apps-and-modules') continue
      files.push(...markdownFiles(path))
    } else if (name.endsWith('.md')) files.push(path)
  }
  return files
}

/**
 * Every unique http(s) URL in the non-entry documentation (`docs/**` minus
 * `docs/apps-and-modules/`, which `collectEntryUrls` covers with real entry
 * locations). Frontmatter, fenced code and inline code are skipped: they
 * hold site assets and examples rather than links to check. The generated
 * `docs/count.md` is skipped too when present, as is `docs/archived/down.md`:
 * the graveyard page deliberately parks links already known to be dead
 * (deleted upstreams) until their entries are removed.
 */
export function collectDocUrls(docsDir: string = DOCS_DIR): EntryUrl[] {
  const byUrl = new Map<string, EntryUrl>()
  for (const file of markdownFiles(docsDir)) {
    const rel = relative(docsDir, file).replaceAll('\\', '/')
    if (rel === 'count.md' || rel === 'archived/down.md' || rel.startsWith('.vitepress/')) continue
    const locationPrefix = relative(ROOT, file).replaceAll('\\', '/')
    let inFence = false
    let inFrontmatter = false
    readFileSync(file, 'utf8').split('\n').forEach((line, index) => {
      if (index === 0 && line.trim() === '---') { inFrontmatter = true; return }
      if (inFrontmatter) { if (line.trim() === '---') inFrontmatter = false; return }
      if (FENCE_RE.test(line)) { inFence = !inFence; return }
      if (inFence) return
      for (const match of line.replace(INLINE_CODE_RE, '').matchAll(MARKDOWN_URL_RE)) {
        const url = match[0].replace(/[.,;:!?'"]+$/u, '')
        if (!url) continue
        const location = `${locationPrefix}:${index + 1}`
        const entry = byUrl.get(url)
        if (entry) { if (!entry.locations.includes(location)) entry.locations.push(location) }
        else byUrl.set(url, { url, locations: [location] })
      }
    })
  }
  return [...byUrl.values()].toSorted((a, b) => a.url.localeCompare(b.url))
}

/** http(s) URLs on lines added by a unified diff (excluding the `+++` header). */
export function extractUrlsFromDiff(diff: string): string[] {
  const urls = new Set<string>()
  for (const line of diff.split('\n')) {
    if (!line.startsWith('+') || line.startsWith('+++')) continue
    for (const match of line.matchAll(/https?:\/\/[^\s)\]]+/g)) {
      const url = match[0].replace(/[.,;:!?'"`]+$/u, '')
      if (url) urls.add(url)
    }
  }
  return [...urls].toSorted()
}

export type LinkOutcome = 'ok' | 'broken' | 'blocked' | 'error'

export interface LinkResult {
  url: string
  outcome: LinkOutcome
  /** Final HTTP status, or null for network-level failures. */
  status: number | null
  message: string
  attempts: number
  cached: boolean
  /** `file:line` locations using this URL, filled in by `checkExternalLinks`. */
  locations: string[]
  /** Current `https://github.com/owner/name` when the linked repository was renamed or transferred. */
  canonicalUrl?: string | undefined
  /** True when the linked GitHub repository is archived upstream. */
  archived?: boolean | undefined
  /** Last push to the linked GitHub repository (ISO 8601), when known. */
  pushedAt?: string | undefined
  /** Stargazer count of the linked GitHub repository, when known. */
  stars?: number | undefined
  /** Latest release tag of the linked GitHub repository, when it has releases. */
  latestRelease?: string | undefined
  /** True when this GitHub repository link's metadata lookup failed, so renamed/archived/stale detection did not run for it. */
  githubMetadataUnknown?: boolean | undefined
  /** Why the GitHub metadata lookup failed, when `githubMetadataUnknown` is set. */
  githubMetadataMessage?: string | undefined
}

/** Which URL sets a run covers: entry links, other docs links, or both. */
export type LinkScope = 'entries' | 'docs' | 'all'

/** Months without a push after which a GitHub repository counts as stale (contributing guide: updated within 18 months). */
export const STALE_MONTHS = 18

/** True when an ISO `pushedAt` timestamp is older than the maintenance window at `nowMs`. */
export function isStalePushedAt(pushedAt: string, nowMs: number): boolean {
  const pushed = Date.parse(pushedAt)
  if (!Number.isFinite(pushed)) return false
  const cutoff = new Date(nowMs)
  cutoff.setMonth(cutoff.getMonth() - STALE_MONTHS)
  return pushed < cutoff.getTime()
}

export const isRetryableStatus = (status: number): boolean => status === 429 || status >= 500

/** Classify a final HTTP status. Auth/rate-limit refusals are inconclusive, not proof of rot. */
export function outcomeForStatus(status: number): LinkOutcome {
  if (status >= 200 && status < 400) return 'ok'
  if (status === 401 || status === 403 || status === 429) return 'blocked'
  return 'broken'
}

export interface FetchResponseLike {
  status: number
  headers: { get(name: string): string | null }
  body?: { cancel(): Promise<void> | void } | null
  text?: () => Promise<string>
}

export type FetchFn = (url: string, init: {
  method: 'HEAD' | 'GET' | 'POST'
  signal: AbortSignal
  redirect: 'follow'
  headers: Record<string, string>
  body?: string
}) => Promise<FetchResponseLike>

const defaultFetch: FetchFn = (url, init) => fetch(url, init)

export type GithubRepoOutcome = 'ok' | 'missing' | 'unknown'

export interface GithubRepoStatus {
  outcome: GithubRepoOutcome
  status: number | null
  message: string
  /** Current `owner/name` when the repository was renamed or transferred. */
  canonicalNameWithOwner?: string | undefined
  /** True when the repository is archived upstream. */
  isArchived?: boolean | undefined
  /** Last push (ISO 8601), when the API reported one. */
  pushedAt?: string | undefined
  /** Stargazer count, when the API reported one. */
  stargazerCount?: number | undefined
  /** Latest release tag, when the repository has releases. */
  latestReleaseTag?: string | undefined
  /** Latest release date (ISO 8601), when the repository has releases. */
  latestReleaseAt?: string | undefined
}

export interface CheckLinkOptions {
  timeoutMs?: number
  retries?: number
  fetchFn?: FetchFn
  sleep?: (ms: number) => Promise<void>
  /** Batched GitHub repository lookup results, keyed by lowercased `owner/name`. */
  githubRepos?: ReadonlyMap<string, GithubRepoStatus>
}

const defaultSleep = (ms: number): Promise<void> => new Promise((resolveSleep) => { setTimeout(resolveSleep, ms) })

/** `Retry-After` (seconds or HTTP date) as a delay, capped so CI stays fast. */
export function retryDelayMs(header: string | null, attempt: number, nowMs: number): number {
  if (header) {
    const seconds = Number(header)
    const delay = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(header) - nowMs
    if (Number.isFinite(delay)) return Math.min(Math.max(delay, 0), MAX_RETRY_DELAY_MS)
  }
  return Math.min(250 * 2 ** attempt, MAX_RETRY_DELAY_MS)
}

interface RequestOutcome { status: number | null; retryAfter: string | null; error: string | null }

async function requestWithRetries(
  url: string,
  method: 'HEAD' | 'GET',
  options: Required<Pick<CheckLinkOptions, 'timeoutMs' | 'retries' | 'fetchFn' | 'sleep'>>,
  counter: { attempts: number }
): Promise<RequestOutcome> {
  let last: RequestOutcome = { status: null, retryAfter: null, error: 'no attempt made' }
  for (let attempt = 0; attempt <= options.retries; attempt++) {
    counter.attempts++
    try {
      const response = await options.fetchFn(url, {
        method,
        signal: AbortSignal.timeout(options.timeoutMs),
        redirect: 'follow',
        headers: { 'user-agent': USER_AGENT, accept: '*/*' }
      })
      // Body is never read; releasing it lets keep-alive connections be reused.
      try { await response.body?.cancel() } catch { /* best effort */ }
      last = { status: response.status, retryAfter: response.headers.get('retry-after'), error: null }
      if (!isRetryableStatus(response.status) || attempt === options.retries) return last
    } catch (error) {
      last = {
        status: null,
        retryAfter: null,
        error: error instanceof Error ? error.message : String(error)
      }
      if (attempt === options.retries) return last
    }
    await options.sleep(retryDelayMs(last.retryAfter, attempt, Date.now()))
  }
  return last
}

const GITHUB_API_VERSION = '2026-03-10'
const GITHUB_GRAPHQL_BATCH_SIZE = 50
const GITHUB_NON_REPO_ROOTS = new Set([
  'apps', 'collections', 'enterprise', 'events', 'explore', 'features', 'issues',
  'login', 'marketplace', 'new', 'notifications', 'orgs', 'pricing', 'pulls',
  'search', 'settings', 'sponsors', 'topics', 'trending', 'users'
])

export interface GithubRepoRef {
  owner: string
  name: string
  /** Lowercased `owner/name` used as lookup key. */
  key: string
  /** True for the repository landing page, false for deeper paths. */
  isRoot: boolean
}

/** Parse `github.com/owner/repo[/...]` into a repository reference. */
export function parseGithubRepo(url: string): GithubRepoRef | null {
  let parsed: URL
  try { parsed = new URL(url) } catch { return null }
  if (parsed.hostname !== 'github.com' && parsed.hostname !== 'www.github.com') return null
  const segments = parsed.pathname.split('/').filter(Boolean)
  if (segments.length < 2) return null
  const owner = segments[0]!
  const name = segments[1]!.replace(/\.git$/i, '')
  if (!owner || !name || GITHUB_NON_REPO_ROOTS.has(owner.toLowerCase())) return null
  return { owner, name, key: `${owner}/${name}`.toLowerCase(), isRoot: segments.length === 2 }
}

interface RequestDefaults {
  timeoutMs: number
  retries: number
  fetchFn: FetchFn
  sleep: (ms: number) => Promise<void>
}

/**
 * Batch-check repository existence through GitHub's GraphQL API. This avoids
 * hundreds of HTML requests that GitHub rate-limits (429) from shared runner
 * IPs, and uses far fewer API points than one REST request per repository.
 */
export async function checkGithubRepos(
  repos: readonly GithubRepoRef[],
  token: string,
  options: RequestDefaults,
  counter: { attempts: number } = { attempts: 0 }
): Promise<Map<string, GithubRepoStatus>> {
  const unique = [...new Map(repos.map((repo) => [repo.key, repo])).values()]
  const statuses = new Map<string, GithubRepoStatus>()
  const headers = {
    'user-agent': USER_AGENT,
    accept: 'application/vnd.github+json',
    authorization: `Bearer ${token}`,
    'content-type': 'application/json',
    'x-github-api-version': GITHUB_API_VERSION
  }

  for (let start = 0; start < unique.length; start += GITHUB_GRAPHQL_BATCH_SIZE) {
    const chunk = unique.slice(start, start + GITHUB_GRAPHQL_BATCH_SIZE)
    const fields = chunk.map((repo, index) =>
      `r${index}: repository(owner: ${JSON.stringify(repo.owner)}, name: ${JSON.stringify(repo.name)}) { nameWithOwner isArchived pushedAt stargazerCount latestRelease { tagName publishedAt } }`
    )
    const body = JSON.stringify({ query: `query {\n${fields.join('\n')}\n}` })
    let status: number | null = null
    let text = ''
    let error: string | null = null
    for (let attempt = 0; attempt <= options.retries; attempt++) {
      counter.attempts++
      try {
        const response = await options.fetchFn('https://api.github.com/graphql', {
          method: 'POST',
          signal: AbortSignal.timeout(options.timeoutMs),
          redirect: 'follow',
          headers,
          body
        })
        status = response.status
        text = typeof response.text === 'function' ? await response.text() : ''
        if (!isRetryableStatus(response.status) || attempt === options.retries) break
      } catch (caught) {
        status = null
        error = caught instanceof Error ? caught.message : String(caught)
        if (attempt === options.retries) break
      }
      await options.sleep(retryDelayMs(null, attempt, Date.now()))
    }

    if (status !== 200) {
      const fallback: GithubRepoStatus = {
        outcome: 'unknown',
        status,
        message: status !== null ? `GitHub API HTTP ${status}` : (error ?? 'GitHub API request failed')
      }
      for (const repo of chunk) statuses.set(repo.key, fallback)
      continue
    }

    let data: Record<string, unknown> | null = null
    try {
      const parsed: unknown = JSON.parse(text)
      if (typeof parsed === 'object' && parsed !== null) {
        const candidate = (parsed as { data?: unknown }).data
        if (typeof candidate === 'object' && candidate !== null && !Array.isArray(candidate)) {
          data = candidate as Record<string, unknown>
        }
      }
    } catch { /* fall through to unknown */ }

    for (const [index, repo] of chunk.entries()) {
      if (!data) {
        statuses.set(repo.key, { outcome: 'unknown', status, message: 'GitHub API returned invalid JSON' })
      } else if (data[`r${index}`] === null) {
        statuses.set(repo.key, { outcome: 'missing', status: 404, message: 'GitHub repository not found' })
      } else if (typeof data[`r${index}`] === 'object' && data[`r${index}`] !== null) {
        const repoData = data[`r${index}`] as Record<string, unknown>
        const release = typeof repoData.latestRelease === 'object' && repoData.latestRelease !== null
          ? repoData.latestRelease as Record<string, unknown>
          : null
        const str = (value: unknown): string | undefined => typeof value === 'string' && value ? value : undefined
        statuses.set(repo.key, {
          outcome: 'ok',
          status: 200,
          message: 'HTTP 200',
          canonicalNameWithOwner: str(repoData.nameWithOwner),
          isArchived: repoData.isArchived === true,
          pushedAt: str(repoData.pushedAt),
          stargazerCount: typeof repoData.stargazerCount === 'number' ? repoData.stargazerCount : undefined,
          latestReleaseTag: release ? str(release.tagName) : undefined,
          latestReleaseAt: release ? str(release.publishedAt) : undefined
        })
      } else if (data[`r${index}`]) {
        statuses.set(repo.key, { outcome: 'ok', status: 200, message: 'HTTP 200' })
      } else {
        statuses.set(repo.key, { outcome: 'unknown', status: 200, message: 'GitHub API returned no repository data' })
      }
    }
  }
  return statuses
}

/**
 * Check one URL: one cheap HEAD probe first, then GET to confirm any non-OK
 * HEAD result (several hosts reject HEAD outright), retrying 429/5xx and
 * transient network errors on GET. Retrying HEAD before falling back to GET
 * only delayed the GET that decides the outcome.
 */
type GithubLinkMeta = Pick<LinkResult, 'canonicalUrl' | 'archived' | 'pushedAt' | 'stars' | 'latestRelease' | 'githubMetadataUnknown' | 'githubMetadataMessage'>

/** Health fields for one GitHub URL from its batched lookups; empty for non-repositories and misses. */
function githubMeta(url: string, status: GithubRepoStatus | undefined): GithubLinkMeta {
  if (status?.outcome === 'unknown') {
    return { githubMetadataUnknown: true, githubMetadataMessage: status.message }
  }
  if (!status || status.outcome !== 'ok') return {}
  const meta: GithubLinkMeta = {}
  const repo = parseGithubRepo(url)
  if (repo && status.canonicalNameWithOwner && status.canonicalNameWithOwner.toLowerCase() !== repo.key) {
    let suffix = ''
    try {
      const rest = new URL(url).pathname.split('/').filter(Boolean).slice(2)
      if (rest.length > 0) suffix = `/${rest.join('/')}`
    } catch { /* keep the repository-root canonical URL */ }
    meta.canonicalUrl = `https://github.com/${status.canonicalNameWithOwner}${suffix}`
  }
  if (status.isArchived) meta.archived = true
  if (status.pushedAt) meta.pushedAt = status.pushedAt
  if (status.stargazerCount !== undefined) meta.stars = status.stargazerCount
  if (status.latestReleaseTag) meta.latestRelease = status.latestReleaseTag
  return meta
}

export async function checkExternalLink(url: string, options: CheckLinkOptions = {}): Promise<LinkResult> {
  const resolved = {
    timeoutMs: options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
    retries: options.retries ?? DEFAULT_RETRIES,
    fetchFn: options.fetchFn ?? defaultFetch,
    sleep: options.sleep ?? defaultSleep
  }
  const counter = { attempts: 0 }
  let meta: GithubLinkMeta = {}
  if (options.githubRepos) {
    const repo = parseGithubRepo(url)
    const status = repo ? options.githubRepos.get(repo.key) : undefined
    meta = githubMeta(url, status)
    // A batched lookup ran but has no entry for this repository: metadata
    // was not verified, which must not look the same as a clean lookup.
    if (repo && !status) meta = { githubMetadataUnknown: true, githubMetadataMessage: 'GitHub API returned no repository data' }
    if (repo && status?.outcome === 'missing') {
      return { url, outcome: 'broken', status: status.status, message: status.message, attempts: 0, cached: false, locations: [] }
    }
    if (repo && status?.outcome === 'ok' && repo.isRoot) {
      return { url, outcome: 'ok', status: status.status, message: status.message, attempts: 0, cached: false, locations: [], ...meta }
    }
  } else if (parseGithubRepo(url)) {
    // No batched lookup at all (no token): HTTP health says nothing about
    // renames/archiving, so flag it rather than reporting a clean result.
    meta = { githubMetadataUnknown: true, githubMetadataMessage: 'GitHub metadata not checked (no GITHUB_TOKEN)' }
  }
  const head = await requestWithRetries(url, 'HEAD', { ...resolved, retries: 0 }, counter)
  if (head.status !== null && head.status >= 200 && head.status < 400) {
    return { url, outcome: 'ok', status: head.status, message: `HTTP ${head.status}`, attempts: counter.attempts, cached: false, locations: [], ...meta }
  }
  const get = await requestWithRetries(url, 'GET', resolved, counter)
  const final = get.error === null || get.status !== null ? get : head
  if (final.status !== null) {
    return {
      url,
      outcome: outcomeForStatus(final.status),
      status: final.status,
      message: `HTTP ${final.status}`,
      attempts: counter.attempts,
      cached: false,
      locations: [],
      ...meta
    }
  }
  return {
    url,
    outcome: 'error',
    status: null,
    message: final.error ?? get.error ?? head.error ?? 'request failed',
    attempts: counter.attempts,
    cached: false,
    locations: [],
    ...meta
  }
}

// ---- On-disk cache (git-ignored `.cache/`) -----------------------------------

interface CachedLinkResult {
  outcome: LinkOutcome
  status: number | null
  message: string
  checkedAt: number
  canonicalUrl?: string | undefined
  archived?: boolean | undefined
  pushedAt?: string | undefined
  stars?: number | undefined
  latestRelease?: string | undefined
}

/** Fresh cached results keyed by URL; empty when caching is off or unreadable. */
export function loadLinkCache(cacheFile: string | null, ttlMs: number, nowMs: number): Map<string, CachedLinkResult> {
  const fresh = new Map<string, CachedLinkResult>()
  if (!cacheFile) return fresh
  try {
    const parsed: unknown = JSON.parse(readFileSync(cacheFile, 'utf8'))
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return fresh
    for (const [url, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value !== 'object' || value === null) continue
      const entry = value as Partial<CachedLinkResult>
      if (typeof entry.checkedAt !== 'number' || nowMs - entry.checkedAt > ttlMs) continue
      if (entry.outcome !== 'ok' && entry.outcome !== 'broken' && entry.outcome !== 'blocked' && entry.outcome !== 'error') continue
      fresh.set(url, {
        outcome: entry.outcome,
        status: typeof entry.status === 'number' ? entry.status : null,
        message: typeof entry.message === 'string' ? entry.message : '',
        checkedAt: entry.checkedAt,
        canonicalUrl: typeof entry.canonicalUrl === 'string' ? entry.canonicalUrl : undefined,
        archived: entry.archived === true ? true : undefined,
        pushedAt: typeof entry.pushedAt === 'string' ? entry.pushedAt : undefined,
        stars: typeof entry.stars === 'number' ? entry.stars : undefined,
        latestRelease: typeof entry.latestRelease === 'string' ? entry.latestRelease : undefined
      })
    }
  } catch { /* missing or corrupt cache: check everything */ }
  return fresh
}

function saveLinkCache(cacheFile: string, results: readonly LinkResult[], nowMs: number, prior: Map<string, CachedLinkResult>): void {
  const merged = new Map(prior)
  for (const result of results) {
    // Metadata-unknown results are not cached: the next run must retry the
    // GitHub lookup instead of reusing a result that was never verified.
    if (result.cached || result.githubMetadataUnknown) continue
    merged.set(result.url, {
      outcome: result.outcome,
      status: result.status,
      message: result.message,
      checkedAt: nowMs,
      canonicalUrl: result.canonicalUrl,
      archived: result.archived,
      pushedAt: result.pushedAt,
      stars: result.stars,
      latestRelease: result.latestRelease
    })
  }
  mkdirSync(dirname(cacheFile), { recursive: true })
  writeFileSync(cacheFile, `${JSON.stringify(Object.fromEntries(merged))}\n`)
}

// ---- Whole-set check ---------------------------------------------------------

export interface GithubMetadataReport {
  /** Distinct `github.com` repositories among the checked URLs. */
  repositories: number
  /** Distinct repositories whose metadata lookup failed (API failure or no token). */
  unknownRepositories: number
  /** True when metadata was checked for every repository in scope. */
  complete: boolean
}

export interface ExternalLinkReport {
  checkedAt: string
  mode: 'all' | 'changed'
  base: string | null
  scope: LinkScope
  total: number
  ok: number
  broken: LinkResult[]
  blocked: LinkResult[]
  errors: LinkResult[]
  /** Working links whose GitHub repository moved (`canonicalUrl` set). */
  renamed: LinkResult[]
  /** Working links whose GitHub repository is archived upstream. */
  archived: LinkResult[]
  /** Working links whose GitHub repository was not pushed to within `STALE_MONTHS` months. */
  stale: LinkResult[]
  /** Working links whose GitHub metadata could not be checked; renamed/archived/stale detection did not run for them. */
  githubMetadataUnknown: LinkResult[]
  /** Repository-level completeness of the GitHub metadata audit. */
  githubMetadata: GithubMetadataReport
  results: LinkResult[]
}

export interface CheckExternalLinksOptions extends CheckLinkOptions {
  concurrency?: number
  /** Cache file to read/write; pass null to disable, omit for the default `.cache/` file. */
  cacheFile?: string | null
  cacheTtlMs?: number
  now?: () => number
  /** Token for batched GitHub repository checks (GITHUB_TOKEN or a PAT). */
  githubToken?: string | null
  /** URL set recorded in the report; collection happens in the CLI. */
  scope?: LinkScope
}

export async function checkExternalLinks(
  entries: readonly EntryUrl[],
  options: CheckExternalLinksOptions & { mode?: 'all' | 'changed'; base?: string | null } = {}
): Promise<ExternalLinkReport> {
  const nowMs = options.now?.() ?? Date.now()
  const cacheFile = options.cacheFile === undefined ? DEFAULT_CACHE_FILE : options.cacheFile
  const cache = loadLinkCache(cacheFile, options.cacheTtlMs ?? DEFAULT_CACHE_TTL_MS, nowMs)
  const unique = [...new Map(entries.map((entry) => [entry.url, entry])).values()]

  const results: LinkResult[] = []
  const toCheck: EntryUrl[] = []
  const locationsByUrl = new Map(unique.map((entry) => [entry.url, [...entry.locations]]))
  for (const entry of unique) {
    const hit = cache.get(entry.url)
    if (hit) {
      results.push({
        url: entry.url,
        outcome: hit.outcome,
        status: hit.status,
        message: hit.message,
        attempts: 0,
        cached: true,
        locations: [...entry.locations],
        canonicalUrl: hit.canonicalUrl,
        archived: hit.archived,
        pushedAt: hit.pushedAt,
        stars: hit.stars,
        latestRelease: hit.latestRelease
      })
    } else toCheck.push(entry)
  }
  const githubRepos = new Map<string, GithubRepoStatus>()
  if (options.githubToken) {
    const refs = toCheck.map((entry) => parseGithubRepo(entry.url)).filter((repo): repo is GithubRepoRef => repo !== null)
    if (refs.length > 0) {
      const checked = await checkGithubRepos(refs, options.githubToken, {
        timeoutMs: options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
        retries: options.retries ?? DEFAULT_RETRIES,
        fetchFn: options.fetchFn ?? defaultFetch,
        sleep: options.sleep ?? defaultSleep
      })
      for (const [key, status] of checked) githubRepos.set(key, status)
    }
  }
  const checkOptions: CheckLinkOptions = githubRepos.size > 0 ? { ...options, githubRepos } : options
  const fresh = await mapWithConcurrency(
    toCheck,
    options.concurrency ?? DEFAULT_CONCURRENCY,
    (entry) => checkExternalLink(entry.url, checkOptions)
  )
  results.push(...fresh)
  results.sort((a, b) => a.url.localeCompare(b.url))
  for (const result of results) result.locations = locationsByUrl.get(result.url) ?? []

  if (cacheFile) {
    try { saveLinkCache(cacheFile, fresh, nowMs, cache) } catch { /* a cache write must never fail the check */ }
  }

  const broken: LinkResult[] = []
  const blocked: LinkResult[] = []
  const errors: LinkResult[] = []
  const renamed: LinkResult[] = []
  const archived: LinkResult[] = []
  const stale: LinkResult[] = []
  const githubMetadataUnknown: LinkResult[] = []
  const repositories = new Set<string>()
  const unknownRepositories = new Set<string>()
  let ok = 0
  for (const result of results) {
    const repo = parseGithubRepo(result.url)
    if (repo) repositories.add(repo.key)
    if (result.outcome === 'ok') ok++
    else if (result.outcome === 'broken') broken.push(result)
    else if (result.outcome === 'blocked') blocked.push(result)
    else errors.push(result)
    if (result.outcome !== 'ok') continue
    if (result.canonicalUrl) renamed.push(result)
    if (result.archived) archived.push(result)
    else if (result.pushedAt && isStalePushedAt(result.pushedAt, nowMs)) stale.push(result)
    if (result.githubMetadataUnknown && repo) {
      githubMetadataUnknown.push(result)
      unknownRepositories.add(repo.key)
    }
  }
  return {
    checkedAt: new Date(nowMs).toISOString(),
    mode: options.mode ?? 'all',
    base: options.base ?? null,
    scope: options.scope ?? 'all',
    total: results.length,
    ok,
    broken,
    blocked,
    errors,
    renamed,
    archived,
    stale,
    githubMetadataUnknown,
    githubMetadata: {
      repositories: repositories.size,
      unknownRepositories: unknownRepositories.size,
      complete: unknownRepositories.size === 0
    },
    results
  }
}

// ---- Changed-in-PR mode ------------------------------------------------------

/** URLs from `entries` whose URL appears on a line added relative to `base` within `paths`. */
export function changedUrls(base: string, entries: readonly EntryUrl[], paths: readonly string[] = ['docs']): EntryUrl[] {
  let diff: string
  try {
    diff = execFileSync('git', ['diff', '--unified=0', `${base}...HEAD`, '--', ...paths], {
      cwd: ROOT,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0' }
    })
  } catch (error) {
    throw new Error(
      `git diff ${base}...HEAD failed (is the base ref fetched? CI uses fetch-depth: 0). `
      + `Pass an explicit base SHA with --changed=<sha>. ${error instanceof Error ? error.message : String(error)}`
    )
  }
  const added = new Set(extractUrlsFromDiff(diff))
  return entries.filter((entry) => added.has(entry.url))
}

/** Entry URLs added or changed relative to `base` (the pre-scope-selection `--changed` behavior). */
export function changedEntryUrls(base: string, entries: readonly EntryUrl[]): EntryUrl[] {
  return changedUrls(base, entries, ['docs/apps-and-modules'])
}

// ---- CLI -----------------------------------------------------------------------

export interface CliOptions {
  mode: 'all' | 'changed'
  base: string | null
  scope: LinkScope
  concurrency: number
  timeoutMs: number
  retries: number
  cacheTtlMs: number
  cacheFile: string | null
  jsonOut: string | null
  reportOnly: boolean
  help: boolean
}

const USAGE = `Usage: bun scripts/check-external-links.ts [options]

  (default)             check every unique URL in scope (default scope: all)
  --changed[=<ref>]     only URLs added/changed vs <ref> (default: $BASE_SHA or origin/main)
  --scope=<scope>       entries (apps & modules only), docs (guides/resources/etc.) or all (default all)
  --concurrency=<n>     requests in flight (default ${DEFAULT_CONCURRENCY})
  --timeout=<ms>        per-request timeout (default ${DEFAULT_TIMEOUT_MS})
  --retries=<n>         retries on 429/5xx/network errors (default ${DEFAULT_RETRIES})
  --cache-ttl=<ms>      reuse cached results younger than this (default ${DEFAULT_CACHE_TTL_MS}=24h)
  --cache-file=<path>   cache file (default .cache/external-link-cache.json); --no-cache disables
  --json-out=<path>     also write the JSON report to <path>
  --report-only         exit 0 even when broken URLs are found (scheduled audits)
  (env)                 GITHUB_TOKEN/GH_TOKEN enables batched GitHub metadata checks; without it
                        GitHub links are reported as metadata-unknown (renames/archiving unchecked)
  --help`

export function parseArgs(argv: readonly string[]): CliOptions {
  const options: CliOptions = {
    mode: 'all',
    base: null,
    scope: 'all',
    concurrency: DEFAULT_CONCURRENCY,
    timeoutMs: DEFAULT_TIMEOUT_MS,
    retries: DEFAULT_RETRIES,
    cacheTtlMs: DEFAULT_CACHE_TTL_MS,
    cacheFile: DEFAULT_CACHE_FILE,
    jsonOut: null,
    reportOnly: false,
    help: false
  }
  const valueOf = (flag: string, raw: string | undefined): string => {
    if (raw === undefined || raw === '') throw new Error(`${flag} needs a value. ${USAGE}`)
    return raw
  }
  const intOf = (flag: string, raw: string | undefined): number => {
    const value = Number(valueOf(flag, raw))
    if (!Number.isInteger(value) || value < 0) throw new Error(`${flag} needs a non-negative integer, got "${raw}".`)
    return value
  }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!
    const [flag, inline] = arg.includes('=') ? arg.split(/=(.*)/s).slice(0, 2) as [string, string] : [arg, undefined]
    const next = () => inline ?? argv[++i]
    switch (flag) {
      case '--help': case '-h': options.help = true; break
      case '--all': options.mode = 'all'; break
      case '--changed': {
        options.mode = 'changed'
        // `--changed origin/main` and `--changed=origin/main` both work; a
        // following flag is not consumed as the ref.
        const candidate = inline ?? (argv[i + 1] && !argv[i + 1]!.startsWith('--') ? argv[++i] : undefined)
        options.base = candidate ?? null
        break
      }
      case '--scope': {
        const value = valueOf(flag, next())
        if (value !== 'entries' && value !== 'docs' && value !== 'all') throw new Error(`--scope must be entries, docs or all, got "${value}". ${USAGE}`)
        options.scope = value
        break
      }
      case '--concurrency': options.concurrency = intOf(flag, next()); break
      case '--timeout': options.timeoutMs = intOf(flag, next()); break
      case '--retries': options.retries = intOf(flag, next()); break
      case '--cache-ttl': options.cacheTtlMs = intOf(flag, next()); break
      case '--cache-file': options.cacheFile = valueOf(flag, next()); break
      case '--no-cache': options.cacheFile = null; break
      case '--json-out': options.jsonOut = valueOf(flag, next()); break
      case '--report-only': options.reportOnly = true; break
      default: throw new Error(`unknown option "${arg}". ${USAGE}`)
    }
  }
  if (options.concurrency < 1) throw new Error(`--concurrency must be at least 1. ${USAGE}`)
  if (options.mode === 'changed' && !options.base) {
    options.base = process.env.BASE_SHA || process.env.GITHUB_BASE_SHA || 'origin/main'
  }
  return options
}

if (import.meta.main) {
  let cli: CliOptions | null = null
  try {
    cli = parseArgs(process.argv.slice(2))
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 2
  }
  if (!process.exitCode && cli) {
    if (cli.help) {
      console.log(USAGE)
    } else {
      const entryUrls = cli.scope === 'docs' ? [] : collectEntryUrls(parseEntries())
      const allEntries = cli.scope === 'entries' ? entryUrls : mergeEntryUrls(entryUrls, collectDocUrls())
      const diffPaths = cli.scope === 'entries' ? ['docs/apps-and-modules'] : ['docs']
      const selected = cli.mode === 'changed' ? changedUrls(cli.base!, allEntries, diffPaths) : allEntries
      const report = await checkExternalLinks(selected, {
        mode: cli.mode,
        base: cli.base,
        scope: cli.scope,
        concurrency: cli.concurrency,
        timeoutMs: cli.timeoutMs,
        retries: cli.retries,
        cacheTtlMs: cli.cacheTtlMs,
        cacheFile: cli.cacheFile,
        githubToken: process.env.GITHUB_TOKEN || process.env.GH_TOKEN || null
      })
      const checkedScope = cli.mode === 'changed' ? `changed vs ${cli.base}` : `all (${cli.scope})`
      const metadataNote = report.githubMetadata.repositories > 0
        ? `, ${report.githubMetadata.unknownRepositories}/${report.githubMetadata.repositories} GitHub metadata unavailable`
        : ''
      console.log(`checked ${report.total} unique external URLs (${checkedScope}): ${report.ok} ok, ${report.broken.length} broken, ${report.blocked.length} blocked, ${report.errors.length} errors, ${report.renamed.length} renamed, ${report.archived.length} archived, ${report.stale.length} stale${metadataNote}`)
      const at = (result: LinkResult): string => result.locations.length > 0 ? result.locations.join(', ') : result.url
      for (const result of report.broken) console.error(`${at(result)}: broken ${result.url} -> ${result.message} (${result.attempts} attempts)`)
      for (const result of report.errors) console.error(`${at(result)}: error ${result.url} -> ${result.message} (${result.attempts} attempts)`)
      for (const result of report.blocked) console.warn(`${at(result)}: blocked (inconclusive) ${result.url} -> ${result.message}`)
      for (const result of report.renamed) console.warn(`${at(result)}: renamed ${result.url} -> ${result.canonicalUrl ?? '?'} (update to the canonical URL)`)
      for (const result of report.archived) console.warn(`${at(result)}: archived upstream ${result.url} (last push ${result.pushedAt ?? 'unknown'})`)
      for (const result of report.stale) console.warn(`${at(result)}: stale (no push since ${result.pushedAt ?? '?'}) ${result.url}`)
      for (const result of report.githubMetadataUnknown) console.warn(`${at(result)}: GitHub metadata unavailable (${result.githubMetadataMessage ?? 'GitHub API lookup failed'}); renamed/archived/stale not checked for ${result.url}`)
      if (cli.jsonOut) {
        mkdirSync(dirname(resolve(cli.jsonOut)), { recursive: true })
        writeFileSync(cli.jsonOut, `${JSON.stringify(report, null, 2)}\n`)
      }
      if (!cli.reportOnly && (report.broken.length > 0 || report.errors.length > 0)) process.exitCode = 1
      // A PR should link the canonical repository, not a redirect to one.
      // Archived/stale upstreams only warn here: failing on them would block
      // every maintenance edit to an archived entry, however small. The
      // weekly audit reports them for maintainer review instead.
      // An incomplete metadata audit is not a successful one: without a
      // working GitHub lookup (or a token) renames/archiving went unchecked.
      // Scheduled audits use --report-only and surface this in their issue
      // instead of failing the workflow step that reports it.
      if (!cli.reportOnly && report.githubMetadata.unknownRepositories > 0) {
        console.error(`GitHub metadata could not be checked for ${report.githubMetadata.unknownRepositories} of ${report.githubMetadata.repositories} repositories (see warnings above); the audit is incomplete — retry when the GitHub API is reachable and GITHUB_TOKEN/GH_TOKEN is set`)
        process.exitCode = 1
      }
      if (!cli.reportOnly && cli.mode === 'changed' && report.renamed.length > 0) {
        console.error('changed links point at renamed or transferred GitHub repositories (see warnings above); update them to the canonical URL')
        process.exitCode = 1
      }
    }
  }
}
