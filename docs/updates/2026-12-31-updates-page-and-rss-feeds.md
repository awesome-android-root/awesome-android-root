---
title: Updates page and RSS feeds are live
description: "The project now publishes an updates page and RSS, Atom and JSON feeds, so new guides, entries and site changes reach your feed reader."
date: 2026-12-31
tags:
  - Site
---

# Updates page and RSS feeds are live

This is the first entry on the new updates page. The site had no single place
to record what changed, so guide additions, new app and module entries, and
structural work were only visible in the commit log. Each of them is published
here from now on, with a date and a short summary.

## Follow the project from a feed reader

The same posts are published in three formats:

- [RSS 2.0](/updates/feed.xml), the format most readers expect
- [Atom](/updates/atom.xml)
- [JSON Feed](/updates/feed.json)

Every page on the site also advertises these feeds, so pasting
`https://awesome-android-root.xyz/` into a feed reader that discovers feeds from
a page is enough. Items carry the full post text with absolute links, so they
render correctly outside the site.

## What gets posted

Updates cover changes that affect readers of the guides, not routine
maintenance:

- New rooting guides, device guides and troubleshooting material
- New app and module entries, and entries removed because the upstream project
  is gone or unmaintained
- Corrections that change a procedure, a warning or a compatibility statement
- Site changes such as new feeds or search features

Fixes to spelling, formatting and links are not posted on their own; they are
noticed through the regular [commit history](https://github.com/awesome-android-root/awesome-android-root/commits/main).

## Where to start

If you are new to the project, the [rooting guides](/rooting-guides/) explain
what root access changes on a device and what it costs in safety terms, and
[apps and modules](/apps-and-modules/) lists the tools for each framework.
