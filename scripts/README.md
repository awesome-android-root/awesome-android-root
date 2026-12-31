# Scripts

This directory contains utility scripts used in the awesome-android-root project.

## optimize-assets.sh

Optimizes the static assets in `docs/public`: the Open Graph cards in
`docs/public/images/og/` through a 64-colour requantization plus lossless
`oxipng`, and the remaining PNGs through `oxipng` only. SVGs are not touched -
they are committed already optimized. File names, formats and dimensions never
change, so Open Graph and favicon consumers keep working. Run it after adding or
replacing an image, then commit the result; it is idempotent.

Requires ImageMagick (`convert`) and Bun (`bunx`).

### Usage

```bash
bash scripts/optimize-assets.sh
```

## app-entries.ts

Lints and indexes the entries of the Apps & Modules category pages
(`docs/apps-and-modules/*.md`) with a single parse pass.

The lint pass checks each line against the entry format documented in
`docs/contributing.md` and the PR template and reports every `file:line`
problem; it never rewrites or reorders entries. Checks cover the entry format,
the `FOSS`/`Proprietary` and framework badges, store icon links, duplicate URLs,
and the recommended-first then alphabetical ordering inside each section.

The index pass generates `docs/public/app-index.json` from the category pages.
It is intentionally not committed: `docs/public/app-index.json` is git-ignored
and rebuilt automatically by `bun run docs:build` before VitePress runs. Each
site deployment therefore includes the current index at
[`https://awesome-android-root.xyz/app-index.json`](https://awesome-android-root.xyz/app-index.json).
The JSON object contains only an `entries` array. Each record has the entry
name (`n`), primary URL (`u`), all unique URLs on the line (`a`, primary first)
and category page slug (`p`).

The same run regenerates the count page and JSON consumed by shields.io
badges: `docs/count.md` (published at `/count`) and `docs/public/count.json`
(published at `/count.json`) with the total entry count, root apps and the
Magisk/KernelSU/APatch/LSPosed module counts. The JSON works with the
shields.io dynamic JSON endpoint, for example:

```markdown
[![Apps & Modules](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fawesome-android-root.xyz%2Fcount.json&query=%24.total&label=apps%20%26%20modules&color=blue&logo=android&style=for-the-badge)](https://awesome-android-root.xyz/apps-and-modules/)
```

The default generation command (`bun run index:build`) writes the index plus
both count outputs and the build-only parsed-records cache
`.cache/app-entries.json` (git-ignored). Lint errors exit nonzero in both
modes, so the `docs:build` chain fails on bad entries and CI needs no separate
`lint:entries` step (which would parse everything again);
`bun run lint:entries` passes `--check`, which writes nothing and is the fast
local/pre-push form. A stale generated index is not checked into source
control; the next site build always regenerates it from the current entries.

The Pagefind indexer (`search-index.ts`) loads the parsed records from that
cache instead of parsing the category files again during the VitePress build;
`loadParsedEntries()` falls back to a fresh parse when the cache is missing or
older than a category file (a bare `vitepress build` without `index:build`).
One build therefore parses the entries once instead of three times.

`/count` and `/count.json` stay published for maintainers and badges, but the
count page is not linked from the nav, sidebar or other pages, and is excluded
from the sitemap, `llms.txt`, `llms-full.txt`, the WebMCP page index and
Pagefind. Its HTML carries `noindex`.

### Usage

```bash
bun scripts/app-entries.ts           # lint + generate app index and count outputs
bun scripts/app-entries.ts --check   # lint only, writes nothing
```

It is also exposed as `bun run index:build` and runs inside `docs:build`.

## page-index.ts

Runs from VitePress `buildEnd` and writes `page-index.json` to the build output:
one `{ title, route, markdown }` record per published page, where `route` is the
clean URL (`/`, `/rooting-guides/`, `/faqs`) and `markdown` the per-page copy
emitted by vitepress-plugin-llms (`/index.md`, `/rooting-guides.md`,
`/faqs.md`). The 404 page and the maintainer-only count page are left out. The
build fails if a listed page has no Markdown copy, since WebMCP `get_page` would
otherwise return an error.

## llms-output.ts

Runs from VitePress `buildEnd`, after vitepress-plugin-llms has written its
files, and finishes the AI-readable outputs. The plugin copies each source page
verbatim, but `x/index.md` is published at `/x.md`, so a relative link such as
`./magisk-guide.md` in `rooting-guides/index.md` would resolve to the missing
`/magisk-guide.md`, and clean routes (`/faqs`) would point agents at HTML.

* **Markdown copies:** every internal link is resolved against its source file
  with `check-links.ts` (`analyzeMarkdown`, `resolveLocalTarget`) and rewritten
  to the root-relative Markdown endpoint from `page-index.ts` `pageLocations()`,
  with `SITE_BASE`, fragments and queries kept. External, `mailto:`, `tel:`,
  protocol-relative and fragment-only links, code and frontmatter are left
  alone. Reference-style or ambiguous links fail the build instead of being
  guessed. Public assets point at their published file.
* **llms-full.txt:** rebuilt from the rewritten copies, so the bundle and the
  per-page files always match. It opens with a title, summary, a numbered
  document directory grouped like `llms.txt`, and an explanation of the
  `<!-- document N of M: URL -->` / `<!-- end of document N of M -->` markers
  around each page. Per-page frontmatter (`url`, `description`) is kept.

`llms.txt` itself comes from the plugin's `customLLMsTxtTemplate`, using the
dedicated LLM navigation in `docs/.vitepress/site/llms.ts` (`LLMS_SECTIONS`).
Its template includes the plugin's v2.1 `{baseUrl}` variable, configured to the
absolute site URL including `SITE_BASE`. The plugin emits H2 file-list sections
directly; the final pass only collapses extra blank lines. That list names every
page exactly once; the human sidebar in `sidebar.ts` repeats groups per route on
purpose and is not used for `llms.txt`. A new page must be added to
`LLMS_SECTIONS` or to `UNLISTED_PAGES` in `page-index.ts`, otherwise
`tests/unit/llms.test.ts` fails.

`bun run test:llms` (`tests/llms.spec.ts`) checks the built output without a
server or browser: `llms.txt` declares its base URL and lists every page and the
bundle exactly once, `llms-full.txt` holds every page once and matches the
copies, and every link in every Markdown copy reaches the same page, file and
anchor as its source link, through the published Markdown URL.

## docs/.vitepress/markdown

One Markdown-It pipeline (`markdown/index.ts`) is shared by the site build, the
link checker and the Pagefind renderer. Three plugins run in order:

* `iconPlugin.ts` replaces `<LandingIcon>` and `<BrandIcon>` with inline SVG from
  `docs/.vitepress/icons.ts`. The same module renders nav and sidebar icons via
  `withIcons`, so the client ships no icon component or icon JavaScript.
* `storeLinkPlugin.ts` turns F-Droid, IzzyOnDroid and Google Play badge links
  into one `<StoreLink>` token.
* `entryPlugin.ts` adds the filter bar, stable entry anchors and filter metadata
  to directory pages.

Icons are keyed by Lucide slug; `IconName` makes a typo in navigation a type
error, and an unknown landing icon fails the build.

## prepare-build.ts

Fetches full git history when `.git/shallow` is present, because VitePress needs
it to compute `lastUpdated`. A failed fetch only logs a warning; the build still
proceeds with the history available. The fetch runs with
`GIT_TERMINAL_PROMPT=0` so a remote that asks for credentials fails fast
instead of hanging a non-interactive build. Run through `docs:build`, which
calls it before regenerating the index.

## check-links.ts

Validates internal Markdown links, images and anchors with VitePress's actual
Markdown token stream. Site builds, link checks and search records share
`docs/.vitepress/markdown/index.ts`, including heading levels, explicit IDs and
entry anchors; there is no copied slugification algorithm to keep synchronized.

Reference links, encoded paths/fragments, query strings, clean `.html` routes,
index pages and `SITE_BASE` are supported. Fenced/inline code, frontmatter and
external URLs are skipped. Real public asset files are checked, including missing
`/images/` assets that the old checker silently accepted. Target pages are parsed
once and cached; errors include source file/line and exit nonzero. No built site,
network or Python installation is required. The reported `checked` count only
counts internal links actually resolved; skipped external links are reported
separately as `externalSkipped` (and validated by `check-external-links.ts`).

### Usage

```bash
bun run check:links
```

## check-external-links.ts

Validates the external URLs used by Apps & Modules entries and the rest of
the documentation — the link-rot check the internal checker deliberately
does not do. It collects every unique entry URL (primary and store links)
with `parseEntries()` from `app-entries.ts` and every other `docs/` URL
(guides, resources, FAQs, troubleshooting, ...) with `collectDocUrls()`
(frontmatter and code are skipped), then checks each with bounded
concurrency (default 12), `HEAD` first with a `GET` fallback for hosts that
refuse HEAD, a 15s timeout, retries on 429/5xx and network errors, and a
24h-TTL result cache in `.cache/external-link-cache.json`. Results are
classified `ok`, `broken` (definitive 4xx such as 404/410), `blocked`
(401/403/429 after retries — the host refuses bots, which does not prove the
link is dead) or `error` (network/timeout/DNS). Broken and errored URLs exit
nonzero; blocked ones are reported but never fail a run on their own. Every
result carries its `file:line` locations.

GitHub repository links are batch-checked through the GraphQL API in the
same run (with `GITHUB_TOKEN`/`GH_TOKEN`). That reports what a 200 response
cannot: the current `owner/name` when a repository was renamed or
transferred (`renamed`, with a `canonicalUrl`), repositories archived
upstream (`archived`), and repositories with no push for over 18 months
(`stale`, the contributing guide's maintenance window), plus stargazer
counts, last-push dates and latest release tags on each GitHub result. All
three lists have working links with upkeep needed; the weekly workflow
reports them for review and a `--changed` run fails on renamed
repositories, so new links use canonical URLs (archived/stale newcomer
links warn rather than fail, so maintenance edits to archived entries are
not blocked forever). When the metadata lookup itself fails (GitHub API
error/outage, an invalid response, or no `GITHUB_TOKEN`), links fall back
to the ordinary HTTP probe but are flagged `githubMetadataUnknown` with
the failure message and counted in the report's `githubMetadata` summary
(`repositories`, `unknownRepositories`, `complete`); such results are not
cached, a non-`--report-only` run exits nonzero, and the weekly issue
lists them as findings instead of closing clean, so an incomplete
metadata audit never looks like a verified one.

Modes: a full audit by default (the weekly `external-links.yml` workflow
audits entry links only, `--scope=entries` over `docs/apps-and-modules/*.md`,
and opens/updates a single tracking issue that it closes only once every
list is empty and GitHub metadata was fully checked; non-entry docs links
are still verified by the changed-only PR check when a PR edits them, and
manually with `--scope=docs`), and `--changed=<base>` for pull requests, which diffs the scoped
`docs/` paths against the base SHA and checks only URLs added or changed in
the PR. `--scope=entries|docs|all` (default `all`) selects the URL sets.
Useful flags: `--json-out=<path>` writes the machine-readable report
(scheduled audits consume it), `--report-only` exits 0 despite findings,
`--no-cache` disables the result cache, and
`--concurrency`/`--timeout`/`--retries`/`--cache-ttl` tune the run.

### Usage

```bash
bun run check:external                              # every external URL (slow, networked)
bun run check:external -- --scope=docs              # non-entry docs URLs only
bun run check:external -- --scope=entries           # entry URLs only
bun run check:external -- --changed=<base-sha>      # only URLs this PR adds/changes
```

## TypeScript and validation

Use the pinned Bun version in `.bun-version` and Node version in `.nvmrc`, then
run `bun install`. `bun.lock` is tracked; use `bun install --frozen-lockfile`
when you want the install to fail instead of changing it.

```bash
bun run typecheck       # native Bun checks, separate runtime environments (run in parallel)
bun run test            # unit tests in tests/unit (entries, icons, links, LLM outputs, Markdown, MCP, middleware, search, SEO)
bun run lint            # internal links and entry lint (blocking on errors)
bun run check:external  # external URLs over the network (changed-only in PR CI, weekly entries audit)
bun run docs:build      # generate counts, render VitePress, then index Pagefind
bun run test:llms       # llms.txt, llms-full.txt and Markdown copies in the build (no browser)
bun run test:browser    # search, filter, home, updates and WebMCP smoke tests; uses installed Google Chrome
bun run check           # all of the above checks, including build/browser tests
bun run hooks:setup     # opt in to the .githooks/pre-push fast checks for this clone
```

`bun run check` runs the independent `typecheck`, `test` and `lint` steps
concurrently through Bun's native `bun run --parallel`, then runs the build and
the `test:llms`/`test:browser` steps (also in parallel) that depend on its
output. A failure in any parallel step fails the whole command. The four
typecheck environments write separate `*.bun-check.tsbuildinfo` files, so
`bun run typecheck` runs them in parallel too. `.githooks/pre-push` (enabled
once per clone with `bun run hooks:setup`) runs the network-free
`check:links` + `lint:entries` pair before pushing.

There is no separate ESLint or formatting configuration. Keep existing style and
use `git diff --check`.

### Native Bun typechecking

All project/CI typechecks use **`bun check`**, not the standalone `tsc` command.
Bun 1.5.0 embeds TypeScript **7.1.2** semantics and standard-library types; verify
with `bun -p process.versions.typescript`. No direct `typescript` dependency is
needed: Bun includes the checker and standard-library declarations. Editors use
their own TypeScript installation, whose version can differ from Bun's; use the
reported version when investigating editor/CLI differences. There is no older
compiler/alias or `vue-tsc` fallback.

The command is `bun check --no-script --incremental -p tsconfig.<environment>.json`.
`--no-script` matters here: this repository already has a `check` package script
for the **full** validation pipeline. Without the flag, `bun check` would run
that script rather than the built-in checker, causing recursion from typecheck.
Keep `bun run check` for the full pipeline and `bun run typecheck` for types only.
`--incremental` stores the result beside each tsconfig as
`tsconfig.<environment>.bun-check.tsbuildinfo` (gitignored) and rechecks only
what changed, so a warm run takes single-digit milliseconds instead of redoing
every file. A cold run, such as CI, behaves like a normal full check.

`bun test --check` is useful for test-local checks, but not a replacement for all
four configurations: it only follows test files and their imports, which need
not cover every theme/config/build/worker source. We keep explicit whole-project
checks and do not run a redundant second checker through the test command.

The tsconfigs select environments, **not TypeScript versions**:

- `tsconfig.browser.json`: theme components/utilities, DOM and Vite client types.
- `tsconfig.tools.json`: build/config/Markdown scripts, Bun and Node types.
- `tsconfig.worker.json`: Cloudflare middleware, WebWorker types.
- `tsconfig.tests.json`: unit/browser-test harnesses, Bun and DOM types.

All use the same built-in Bun checker and shared strict configuration, including
`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `noUnusedLocals`,
`noUnusedParameters`, `noImplicitOverride` and `noFallthroughCasesInSwitch`. `skipLibCheck`
skips dependency declarations, not custom code. No custom-code typechecks are
disabled. Lucide's undeclared per-icon `__iconData` exports have a narrow ambient
contract using its official `LucideIconData` type, not an untyped module shim.

### Vue render code and TypeScript 7

Stable vue-tsc 3.3.14 still depends on the removed legacy JavaScript compiler API;
changing an import path does not make it compatible with native TypeScript 7.
Rather than installing a second/older compiler or maintaining a compiler shim,
our ten custom Vue SFCs were ported to **Vue TSX render components**. This is still
Vue's `defineComponent`, refs, lifecycle, native dialog and Teleport, not React or
a new framework. Both setup logic **and rendered expressions/props/handlers** are
checked directly by TypeScript 7.

Vite's existing Oxc transform uses Vue's shipped automatic JSX runtime. There is
no extra JSX plugin/compiler dependency. `jsx: preserve` lets Bun check the render
code without emitting it; Vite performs the actual transform. In TSX, read/write
refs with `.value`, use `onClick`/`onInput` handlers and pass typed props normally.
CSS lives beside the component in namespaced stylesheets; search styles still
lazy-load with the dialog. Preserve those boundaries when adding selectors.
The third-party Markdown-actions SFC remains upstream code; its only published
prop (`showDownload`) has a narrow explicit declaration rather than a wildcard
SFC shim. VitePress's own vendor SFCs are still built normally.

The separate traffic-publication Python utility and Bash asset tool remain in
their original languages; site/link validation uses Bun.

### Bun tests, including browser tests

Both `bun run test` (unit tests) and `bun run test:browser` use `bun:test` and
Bun's `expect`. Browser tests use `puppeteer-core` to drive **installed Google
Chrome**, or `CHROMIUM_PATH` for an explicit compatible binary. There is no
Playwright dependency, browser bundle/downloader or second test runner.
Unit tests live in `tests/unit/*.test.ts`; the browser smoke suite lives in
`tests/browser.spec.ts` (`test:search`, `test:filter`, `test:navbar`,
`test:home`, `test:updates`, `test:webmcp` and `test:a11y` run its individual
sections). After
building, plain `bun test` runs both suites; `bunfig.toml` excludes local audit
checkouts and generated output from discovery.

`tests/browser.spec.ts` starts one production preview, waits for readiness, launches
one Chrome instance for the full suite and closes both during teardown, including
launch failures. Each test gets an isolated browser context. Port 4173 must be
free; an existing preview is rejected rather than silently testing stale output.
Tests are serial and use Puppeteer's built-in locators/condition waits, not fixed
sleeps or a new assertion framework. The tradeoff is relying on installed Chrome
rather than a driver-pinned browser; a runner Chrome update may require a driver
update.

### CI cost

The pre-trim hosted run spent 7s building the site, **26s installing Chromium**,
8s on browser tests, and 29s in a separate deployment job. The approximately
1m45s total was pipeline overhead, not a 1m45s VitePress build.

At that point CI used the Ubuntu runner's existing Chrome, ran just the two
search smoke checks and deployed the validated workspace directly. There is no
browser installation/apt step, artifact upload/download or second checkout/
runtime/cache setup for deployment. Fork PRs still build/test without accessing
deployment secrets. Those changes reduced orchestration work, not the amount of
content being generated.

Hosted measurement for that cleanup (`71c8b7b`, run `45878710548`): first job
start through deployment/last-job completion fell from **101s to 48s (-52.5%)**.
The combined build/test/deploy job took 39s; the site build step took 5s and the
two browser smoke tests 3s. The separate named links job took 7s. These are one
observed run each, including the dependency-cache save then in use, not an SLA
or controlled VitePress performance benchmark. Compare with pre-trim run
`45876641490`; full job timestamps, not the sum of parallel jobs, define total.

Current architecture: one `Build documentation` job with parallel steps
inside it. Internal links, typechecks (all four environments in parallel),
unit tests and — on pull requests — only the external URLs the PR adds
or changes run concurrently; then the production build (whose `index:build`
step lints the entries and caches the parsed records for Pagefind, so there
is no separate lint parse); then the LLM and browser suites in parallel; and
only then deployment, so every check gates it and the job still deploys its
own validated workspace directly, without an artifact download; pull
requests additionally upload the built site as a preview artifact, which
is the only preview fork pull requests get (Cloudflare deploys need
repository secrets GitHub withholds from forks).
Splitting this into dependent `quality` and `build` jobs was measured slower
end-to-end (a 50s single-job run became a 57s two-job span: dependent jobs
serialize checkout/setup/provisioning instead of overlapping), so the
parallelism lives inside the job instead. Measured step timings on run
`52108043078` (PR #330, one observed run, second resolution): job setup 3s,
checkout 3s, Setup Bun 2s, Setup Node 4s, install under 1s, pre-build
checks 1s, changed-external check 4s for a 35-URL PR, build 8s, LLM+browser
validation 9s, preview artifact upload 3s, and the Wrangler deploy 12s
(main/same-repository PRs only), plus about 9s of queue/provisioning before
the job starts. The changed-external check therefore runs inside the
pre-build parallel group on pull requests (skipped on pushes), overlapping
its network time instead of serializing it. The remaining large items are
platform provisioning, the two pinned runtime setups, the Wrangler deploy
and the browser suite; none is removable without a correctness or stack
trade, and the `buildEnd` phases (Pagefind ~0.9s, llms finalize ~0.3s, page
index ~0.01s measured locally) are too small to overlap further.
Repository settings have no
required status checks to preserve
(classic branch protection returns 404 "Branch not protected" and the active
ruleset only blocks branch deletion and non-fast-forward pushes). The
dependency cache step was removed: across 25 successful runs a cold
`bun install --frozen-lockfile` finished in at most 1s while restoring
`~/.bun/install/cache` cost 3-6s (median 5s), so the cache was a net loss.
Link rot in long-standing entries is covered separately by the weekly
full-audit workflow (`.github/workflows/external-links.yml`), which reports
through a tracking issue rather than a deployment.

Measured baseline for the previous serialized/cache architecture (same 25
successful runs on `main`, 2026-11-30 to 2026-12-01): first job start to last
job completion had a median of **63s** (min 44s, p75 68s), composed of the
serialized links job (median 9s), roughly 4s of second-runner provisioning, and
the build job (median 50s, including a median 5s cache restore).

Hosted measurement of the final single-job workflow (PR run `46890648914`):
first job start to last job completion was **46s and 38s** on two runs against
that 63s baseline, with one job instead of two serialized ones. An intermediate
iteration of the same PR, with the links job running in parallel, measured
35-52s. The deterministic savings are the removed serialization (about 13s)
and cache overhead (about 5s); the remaining spread is normal step variance
(browser tests 5-16s, setup-node 1-4s, build 5-8s). Point measurements, not an
SLA.


## Pagefind search

`docs/.vitepress/config.ts` invokes `scripts/search-index.ts` from VitePress's
`buildEnd` hook, after all HTML is rendered. This uses Pagefind's official Node
API directly. The community plugin supports VitePress 2 alpha; the reasons for
not adopting it here are its current integration/loading model and our entry/MCP
requirements, not a claim of incompatibility. See
[the source-reviewed pros and cons](PAGEFIND-DECISION.md).
The index is written to the ignored `docs/.vitepress/dist/pagefind/` directory.
Entry records are read from the `.cache/app-entries.json` cache written by
`index:build` (see `app-entries.ts` above), not re-parsed here. Pages and
synthetic entries are added to Pagefind through a bounded pool of 4 concurrent
`addHTMLFile` calls — profiling showed concurrent calls are safe with this
WASM-backed API and measurably faster than awaiting 900+ files one by one,
with identical output counts. Every build verifies that all synthetic entry
URLs match unique, rendered app anchors and that those list items carry
Pagefind's category-exclusion attribute. Each rendered entry ID must be
consumed exactly once by the shared entry parser. Excluded category pages do
not leak synthetic entries into search. Category introductions/headings
remain searchable; app lists are not indexed twice.

Output is written to `.pagefind-staging` and published as `pagefind/` only after
successful indexing and service cleanup, and only after the complete validated
index exists. The swap moves the previous index aside first and restores it if
promotion fails, so a failed build keeps the last good index instead of a
partial or missing one. This uses cheap build-time invariants,
not another browser suite or private-fragment-format inspector.

Deploy the entire build output, including this directory, on any static host.
Do not run a separate search server or commit generated search files.

For local search, use a production preview:

```bash
bun run docs:build
bun run docs:preview
```

`docs:dev` supports theme/content editing but does not generate or serve an index.
Its search error message links the workflow above. After editing entries,
rebuild before testing search. A failed index request shows an accessible error
with a Retry button that resets Pagefind's failed module/worker state.

### Indexing and ranking

- Only `.vp-doc` content is indexed. Navigation, sidebar, footer, Markdown action
  buttons, SVGs, store badges, the directory filter bar and heading permalinks
  are excluded.
- `search: false` frontmatter, the landing layout and 404 are excluded.
- Each app/module gets one synthetic HTML record with a stable anchor in its
  existing category page. The Markdown plugin adds anchors without changing any
  Markdown files or existing heading URLs, and excludes those list items from
  the category's index to avoid duplicate descriptions.
- App names use Pagefind's default h1 weight (7). Category, section, verified
  framework tags and repository/developer terms use weight 0.5. Descriptions
  retain normal weight. There is no blanket boost for every directory page.
- Aliases come automatically from existing names/descriptions and GitHub/GitLab
  owner/repository names, including split CamelCase and hyphens. Maintain those
  source fields; there is no second manually synchronized alias database.
- English stemming and prefix matching remain enabled; `+` and `#` are kept for
  technical terms such as C++. In a 48-candidate pool, nearly three times the
  18 shown, the client promotes exact titles, then focused title prefixes,
  leaving other ordering intact. This avoids arbitrarily inflating index
  weights for exact names while keeping an exact match discoverable among
  hundreds of hits.
- Pagefind is not edit-distance fuzzy search. Its inverse-prefix fallback handles
  some typos (for example `AdAwayy`), but a missing/internal letter can give broad
  matches. Use another spelling or quoted exact terms to narrow those results.

The themed native-dialog UI and Pagefind engine/metadata lazy-load on opening.
Index chunks and fragments load only for nonempty queries. A ranked pool of 48
candidate fragments is fetched per query, never the whole corpus, and result
cards cap at 18. Each query warms its index chunks through Pagefind's
`preload()` during the debounce window; chunks are cached, so the debounced
search adds no duplicate requests. Queries are debounced, stale responses
ignored and failed imports retried
with a fresh module URL only on failure. The same lazy Pagefind instance powers
WebMCP `search_site`. `list_pages` and `navigate_to_page` read the small
build-time `page-index.json` (titles, routes and Markdown paths, a few KB), and
`get_page` fetches only the requested page's Markdown copy. No tool downloads
`llms-full.txt`, which stays published for other consumers. `navigate_to_page`
goes to the canonical route from the index, so `/index.md` opens `/`, and the
404 and count pages are never listed or returned.
The WebMCP component loads only after mount when `document.modelContext` exposes
callable `registerTool`. Unsupported browsers do not fetch its module and the
site works normally. Registrations run independently; when available,
`waitForToolsUntil()` receives a promise covering the component import and all
registration attempts. It settles after those attempts finish.
Disposal aborts the registration signal. The native API is retained because
the current [`useWebMCP()`](https://vueuse.org/core/usewebmcp/) integration
does not forward the native execution `AbortSignal` that `get_page` passes to
its Markdown fetch. Keep the Pagefind loader shared with the search dialog to
avoid duplicate engines/workers. When Pagefind loading fails, an unavailable
module probe produces `SEARCH_UNAVAILABLE`; ambiguous Pagefind failures are
logged and returned as `INTERNAL_ERROR`.
Ctrl/Cmd+K intentionally opens search even from an editable field; `/` does not
interrupt typing. Enter with no arrow selection opens the first result. Search's
shortcuts, arrow/Enter selection, Escape, reset,
focus restoration, mobile layout and both color schemes remain supported.

### Subpath deployments

Set `SITE_BASE` to a leading/trailing-slash path at build and preview time:

```bash
SITE_BASE=/android-root/ bun run docs:build
SITE_BASE=/android-root/ bun run docs:preview
# In a separate terminal:
SITE_BASE=/android-root/ bun run test:search
```

Pagefind imports use VitePress's base; its `baseUrl` prefixes clean result URLs.
No browser code calls a search backend. If requests 404 after deployment, check
that the base matches hosting and that `/BASE/pagefind/` was uploaded. Search
requires fetching its index, so an uncached index is unavailable offline; normal
site navigation still works. The PWA precaches only the icons and logos the app renders.

`test:search` starts and stops its own preview on port 4173. Install Google Chrome
locally, or set `CHROMIUM_PATH=/absolute/path/to/chrome` for a compatible Chromium
binary. CI uses Google Chrome already provided by `ubuntu-latest`; it does not
download a browser.

### Which tests cover search?

- `tests/unit/search.test.ts`: exact/prefix ranking, partial-title and
  description-only ordering, special-character queries, the 18-result cap and
  beyond-cap exact-title promotion, deterministic out-of-order
  search/fragment completion and cancellation, single-flight loader imports
  and initialization retries, and late-import Retry isolation with
  active-instance destruction. Run `bun test tests/unit/search.test.ts`.
- `tests/browser.spec.ts`: **eleven** production-output smoke tests sharing a
  single preview server and Chrome instance: three search tests (strict lazy
  loading, engine initialization on open from the configured base, Pagefind/WASM
  results, highlights, keyboard selection, IME Enter safety, entry navigation,
  exact-title promotion with the 18-result cap, Escape/focus restoration,
  mobile viewport layout, duplicate-import protection, and in-place Retry
  recovery), one directory-filter test (framework/license/query filtering, URL
  state sync, section hiding and category navigation), one navbar test (the
  search trigger, theme toggle and menu button form one evenly spaced cluster
  of 44px targets below 48rem), one home test (the three hero calls to action
  keep one row at desktop width and the third opens the updates page, and the
  sponsor card fills its section instead of rendering as a floating logo),
  three updates tests (tag filtering, `?tag=` restoration, unknown-tag
  fallback, history replacement, the page's sidebar/outline chrome and
  subscription buttons, and the RSS, Atom and JSON feed documents), one WebMCP
  test (tool registration, live callbacks and router navigation), and one
  accessibility test (axe-core over the home page, a category page and FAQs: no
  critical violations gate, serious ones are printed for follow-up). Run
  `bun run test:browser` (or `test:search`, `test:filter`, `test:navbar`,
  `test:home`, `test:updates`, `test:webmcp`, `test:a11y`).

Removed the broad third-party relevance matrix, generic theme-controls journey,
mobile duplicate of entry navigation and fragment retry duplicate. The owned
ranking/race logic and MCP input/route validation also stay in cheap Bun unit
tests. These tests are not certification of all mobile or theme interactions.
The one-time gzip-fragment inspector (`test:index`) and corpus-size audit were
removed. Build-time Pagefind errors and duplicate entry IDs already fail the
build; the source link checker validates the shared anchor pipeline. Broad
mechanical-migration smoke tests and a redundant browser race scenario were
removed rather than maintained alongside focused regression tests.

### Accessibility maintenance

Search uses one option element per result, with input focus retained through
`aria-activedescendant`; options are not separate Tab stops or nested controls.
Keep its instructions associated with the input and its selection styling intact.
The theme switch's checked state means **dark theme is enabled**.

### Version policy

Dependencies use the latest compatible stable releases; VitePress intentionally
stays on its newest alpha (`2.0.0-alpha.21`). Vue and Vite are declared directly
because custom code imports them rather than depending on transitive hoisting.
The standalone Markdown-it runtime dependency was removed: use the shared
VitePress renderer instead of introducing Markdown-it 15 beside VitePress's 14.x
pipeline. Its latest 14.x type declarations are retained for token/plugin types.

Bun's TypeScript 7.1.2-compatible checker checks all custom code directly; the former 6.0.3/vue-tsc
compatibility exception was removed by the Vue TSX port described above. Bun
1.5.0 and Node 26 remain on stable releases. GitHub Actions use major version
tags such as `@v7` rather than commit SHAs or point releases.
