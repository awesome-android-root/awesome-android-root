# AGENTS.md

Guidelines for coding agents and automated contributors working in `awesome-android-root`.

## 1. Repository Fundamentals

* This is a community-curated Android rooting knowledge base and VitePress documentation site.
* Primary content lives in `docs/`.
* App and module listings in `docs/apps-and-modules/` are the source of truth.
* `README.md` is an index and landing page, not a duplicate database.
* Site configuration and theme code live under `docs/.vitepress/`.
* Validation utilities are under `scripts/`.
* Contribution guidelines are in `CONTRIBUTING.md`.
* Prefer small, focused, reviewable changes.
* Preserve existing conventions unless there is a clear reason to change them.
* Never fabricate facts, links, compatibility claims, licenses, releases, CVEs, or project status.

## 2. Before Editing

1. Read the relevant file and surrounding content.
2. Search for duplicates, aliases, references, and affected headings.
3. Check existing taxonomy and formatting conventions.
4. Verify important technical claims against authoritative upstream sources.
5. Make the smallest change that fully solves the task.

Do not rewrite unrelated content or perform broad cleanup unless explicitly requested.

## 3. Apps and Modules

For entries in `docs/apps-and-modules/`:

* Put each project in the category that best matches its purpose.
* Prefer an existing category over creating a new one.
* Do not duplicate an existing project.
* Keep categories, subcategories, and entries consistently ordered.
* Follow the existing convention: recommended entries first, then alphabetical order.
* Prefer authoritative links, generally:

  1. GitHub
  2. F-Droid
  3. Official website
  4. Google Play
* Keep descriptions short, factual, technical, and grammatically correct.
* Lead with what the project actually does, preferably using an action verb, such
  as "Removes blur from HyperOS." Avoid repetitive introductions such as
  "An LSPosed module designed to..." or "A Magisk module that..." when the
  framework is already conveyed by the badges.
* Remove promotional language, filler, and unsupported superlatives such as
  "best" or "powerful". Do not repeat the project name unnecessarily.
* Omit framework API names and versions, such as "Uses libxposed API 102", from
  entry descriptions; focus on functionality instead.
* Preserve relevant requirements, compatibility limits, safety warnings, and
  technical details. Mention a framework in the description when its role is
  important or cannot be conveyed accurately by the badges alone.
* Do not invent functionality to make a description more specific or longer.
  Check the upstream project when the existing description is unclear; add
  useful, verified detail when addressing short-description lint warnings.
* Use framework tags only when verified:
  `[M]` Magisk, `[K]` KernelSU, `[A]` APatch, `[LSP]` LSPosed/Xposed.
* Mark `FOSS` only when the source and license support it.
* Store badges must point to the correct application.
* Do not add or remove `⭐` without understanding its existing meaning.

Typical format:

```markdown
- **[Name](link)** - Short factual description. `FOSS` `[M]`
```

## 4. Technical and Rooting Content

Rooting instructions can cause data loss, bootloops, or device damage.

Verify claims involving:

* Android and device compatibility
* Bootloader and partition requirements
* `boot`, `init_boot`, `vendor_boot`, and firmware
* Magisk, KernelSU, APatch, Zygisk, LSPosed/Xposed
* Play Integrity, SafetyNet, root hiding, Knox, OTA, and encryption
* Exploits, CVEs, security behavior, and maintenance status

For device-specific guides, verify the exact model, Android version, partition layout, bootloader state, image type, flashing method, and recovery procedure.

Never generalize device-specific instructions without evidence.

Do not weaken warnings about backups, data loss, bricking, firmware mismatch, or security implications.

Commands must be understood and relevant before being added.

## 5. Markdown, Links, and Navigation

* Preserve frontmatter and metadata unless the task requires changes.
* Do not casually modify SEO, JSON-LD, canonical URLs, or social metadata.
* Treat headings and generated anchors as public interfaces.
* Before renaming or moving headings, search for references to their anchors.
* Keep VitePress navigation and sidebars synchronized with page structure.
* Do not delete assets, scripts, or configuration without checking references.
* Preserve custom Markdown plugins and their expected behavior.
* Do not introduce shared mutable state into Markdown rendering.
* Prefer build-time rendering for static chrome: `<LandingIcon>` and
  `<BrandIcon>` become inline SVG through `docs/.vitepress/icons.ts`, and nav
  icons use the same source. Do not add client components for static icons.

For internal links:

```bash
bun run check:links
```

External links should be authoritative and verified when relevant.

### AI-readable outputs

`llms.txt`, `llms-full.txt` and the per-page Markdown copies (`/faqs.md`,
`/rooting-guides.md`) are generated during `docs:build`. Never edit them by hand.

* `docs/.vitepress/site/llms.ts` (`LLMS_SECTIONS`) is the navigation for
  `llms.txt` and the `llms-full.txt` directory. When adding, removing or moving a
  page, list it there exactly once, or add it to `UNLISTED_PAGES` in
  `scripts/page-index.ts`. Do not feed the human sidebar to the LLM plugin; it
  repeats groups per route on purpose.
* Write internal links as ordinary relative or root-relative inline links.
  `scripts/llms-output.ts` rewrites them to published Markdown URLs. It fails
  the build on reference-style links that need rewriting instead of guessing.
* Keep LLM files and Markdown copies out of the sitemap.

### Titles and meta descriptions

Target lengths for every page:

* Title: 50 to 60 characters. Absolute maximum 70.
* Meta description: 110 to 155 characters. Absolute range 70 to 160.

Rules:

* Put the primary keyword first. Drop trailing qualifiers before shortening a
  keyword-rich title.
* The site suffix `| Awesome Android Root` counts toward the title length.
* Never put the site name in a frontmatter `title`. VitePress appends it, which
  renders a duplicated title such as `Privacy | Awesome Android Root |
  Awesome Android Root`. The only exception is `docs/index.md`, which sets
  `titleTemplate: Awesome Android Root` and therefore uses its title verbatim.
* Write descriptions from the actual page content. Do not pad them to reach a
  length and do not use claims the page does not support.
* Quote a frontmatter `description` in YAML when it contains a colon.
* Keep `og:title`, `twitter:title`, `og:description`, and `twitter:description`
  overrides in sync with `title` and `description` when they repeat them.
* `docs/count.md` and `docs/public/count.json` are generated and gitignored.
  Edit the page frontmatter and JSON fields in `scripts/app-entries.ts`, since the
  build regenerates both files.

## 6. Site and Code Changes

The project uses Bun, Node.js, VitePress/Vue, Markdown/YAML, TypeScript/TSX,
Python, and Bash. Use the pinned runtimes in `.bun-version` and `.nvmrc`.
Custom Vue components use checked TSX and Vue's JSX runtime, not React or
`vue-tsc`; preserve the existing rendering and stylesheet conventions.

Use the existing commands from `package.json`:

```bash
bun run docs:dev
bun run docs:build
bun run docs:preview
```

When changing TypeScript:

* Use modern ECMAScript syntax.
* Prefer `const` and `let`.
* Keep functions focused and deterministic.
* Avoid unnecessary dependencies and abstractions.
* Preserve existing behavior unless a change is required.
* Keep all four strict typecheck environments: browser, tools, worker, and tests.
* Use `bun run typecheck`; it invokes native `bun check --no-script` without a
  direct TypeScript dependency. Plain `bun check` runs our full `check` script.
* Use `bun:test` and its assertions for tests; avoid ignores, disabled strictness,
  and untyped shims. Validate untrusted runtime input.

For dependency changes, check existing dependencies before adding new ones.
Keep VitePress on the project's chosen alpha line; do not add a second compiler.

### Modern web guidance

For VitePress theme and client-side changes, consult [Modern Web Guidance](https://github.com/googlechrome/modern-web-guidance) for current, task-specific patterns rather than outdated examples.

* Prefer semantic HTML, modern CSS, and native browser APIs before custom JavaScript or new dependencies.
* Keep interfaces keyboard-accessible, with managed focus, accessible names, readable contrast, and reduced-motion support.
* Optimize loading, responsiveness, and layout stability without speculative complexity.
* Adapt examples to Vue/VitePress, guard browser-only APIs during server rendering, and verify affected behavior in browsers.


## 7. Validation

For documentation changes:

```bash
bun run check:links
bun run docs:build
```

For app and module entries, also run:

```bash
bun run lint:entries # checks entry format, ordering and badges without regenerating files
bun run index:build  # regenerates the app index, count page and count JSON
```

For code changes, run the relevant tests and typechecks; use the full pipeline
before completing site/search changes:

```bash
bun run typecheck
bun run test         # focused unit tests
bun run test:llms    # llms.txt, llms-full.txt and Markdown copies of the last build
bun run test:browser # built-site search, filter and WebMCP smoke tests; requires Google Chrome or CHROMIUM_PATH
bun run check        # types, unit tests, lint, production build, LLM output and browser tests
```

Search uses Pagefind generated from rendered HTML. Preserve entry anchors,
configured-base URLs, lazy loading, keyboard/focus behavior and retry recovery.
Keep focused regression tests rather than expanding a broad browser matrix.

CI runs internal links, entry lint, typecheck, unit tests, the build, LLM output
tests and browser tests as blocking steps. `docs:build` also runs
`index:build` and generates Pagefind. The app index is generated into the
ignored `docs/public/app-index.json` and included in each deploy; do not commit
that output. See `scripts/README.md` for local search and validation commands.
The build needs full git history because of `lastUpdated`.

For Cloudflare Pages, use `bun run docs:build` as the build command and
`docs/.vitepress/dist` as the output directory. Pin the build environment using
`.bun-version` and the `engines.node` field in `package.json`.

For site configuration or theme changes, build the site and manually inspect affected behavior when practical.

Build success alone does not prove factual correctness or external link validity.

### Tests

Add or keep a test only when it guards behavior that can regress: logic in
`scripts/` or the theme, or a public contract such as URLs, anchors, generated
outputs, or WebMCP tools.

* Do not commit one-time checks. Verify a fix, a content string, a version
  claim, a description, or a reported reproduction manually during the task.
* Do not duplicate what `check:links`, `lint:entries`, typecheck or another
  test already enforces. Extend an existing test before adding a file.
* A new regression test must fail without the fix. Check this before
  committing.
* Use browser tests only for behavior that needs a real browser. Check built
  files directly when a file is enough.
* Remove tests for features that no longer exist.

## 8. Contributions

Keep each contribution focused and reviewable.

A good PR should explain:

* What changed
* Why it changed
* What was validated
* Any relevant uncertainty

Commit messages should describe the actual change, for example:

```text
add Battery Monitor to performance tools
fix broken customization link
sort app-modification categories
update KernelSU guide links
```

Avoid vague messages such as `update stuff` or `changes`.

Follow existing issue and PR templates.

## 9. AI-Assisted Work

AI may assist with implementation, formatting, proofreading, and mechanical maintenance.

Human judgment is required for:

* Project inclusion
* Categorization
* Recommendations
* Technical claims
* Compatibility
* Trustworthiness
* Licensing
* Statements about upstream behavior

Do not treat generated text as evidence.

Do not generate filler, fake completeness, repetitive summaries, or formulaic prose.

## 10. Scope and Safety

Do not automatically:

* Rewrite unrelated descriptions
* Reformat unrelated files
* Upgrade dependencies
* Redesign navigation
* Change SEO metadata
* Replace links without reason
* Add new categories for a single entry
* Introduce frameworks or tooling
* Perform unrelated refactors

For large structural changes, verify important invariants such as entry counts, links, anchors, categories, and unchanged content where applicable.

Never commit secrets, credentials, tokens, or private authentication data.

Preserve least-privilege permissions in GitHub Actions.

## 11. Style

* Write concise, natural, factual prose.
* Avoid marketing language and unsupported claims such as "universal", "undetectable", "100% compatible", or "completely safe".
* Use existing emojis only where they have an established semantic purpose.
* Do not add decorative formatting.
* Never use the em dash character (`—`).

## 12. Definition of Done

All checks in section 7 pass, the change sits in the correct category with
correct links, tags, and badges, and the diff contains no unrelated edits.

**Core principle:** Prefer accurate, concise, sourced, and maintainable changes over large, speculative, or impressive-looking changes.
