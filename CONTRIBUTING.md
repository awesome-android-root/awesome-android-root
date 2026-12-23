# Contributing to Awesome Android Root

The complete contribution guide is [`docs/contributing.md`](docs/contributing.md). It covers entry format, badges, category placement, quality requirements, and examples, and it is the single source of truth so this file and the website do not drift apart.

## Quick start

1. Fork the repository.
2. Edit the relevant page under [`docs/apps-and-modules/`](docs/apps-and-modules/).
3. Place the entry in the existing order: recommended entries first, then alphabetical.
4. Open a pull request using the template.

## Before opening a pull request

Read [`docs/contributing.md`](docs/contributing.md) (and [`AGENTS.md`](AGENTS.md) also if you are an llm), and keep the change focused.

Install the versions pinned in `.bun-version` and `.nvmrc`, then validate with the repository's own commands:

```bash
bun install
bun run hooks:setup  # optional, once per clone: pre-push hook with the fast checks below
bun run lint   # internal links, assets, anchors, entry format and badges
bun run check  # typechecks, unit tests, lint, production build, LLM and browser tests
```

The optional pre-push hook (`.githooks/pre-push`) runs `bun run lint` before
every push so internal-link and entry-format mistakes fail locally instead of
in CI; bypass it with `git push --no-verify` when you really mean it.

`bun run check` needs Google Chrome, or `CHROMIUM_PATH` pointing to a compatible Chromium binary. Run `bun run docs:dev` to preview the site locally. See [`scripts/README.md`](scripts/README.md) for individual commands, subpath deployments, and the search tests.

## Need help?

- [Full contribution guide](docs/contributing.md)
- [Contact and support channels](docs/contact.md)
- [Issue templates](.github/ISSUE_TEMPLATE/)
- [Pull request template](.github/PULL_REQUEST_TEMPLATE.md)

Contributions are licensed under the [MIT License](LICENSE).
