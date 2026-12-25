---
title: Links in the docs load ahead from a missing file
about: [docs]
date: 2026-12-25
type: bug
status: new
minor: true
code: [src/docs-site/next.config.mjs, src/docs-site/package.json, .github/workflows/docs.yml]
---

On docs.dualinput.app, the browser fetches part of a page before you click its link, so that it opens faster. It asks for a file name that the site doesn't have, so each of these fetches fails with a 404 and an error in the browser's console. A click still opens the page. A reader loses only the head start.

The file is there, under another name. For What syncs, on the live site on 2026-12-25:

| | Under `/pilots/what-syncs/` | Answer |
| --- | --- | --- |
| What the browser asks for | `__next.!KGRvY3Mp.$oc$slug.__PAGE__.txt` | 404 |
| What the site has | `__next.!KGRvY3Mp/$oc$slug/__PAGE__.txt` | 200 |

So the build wrote folders where the browser expects dots. The site is built with Next.js 16.4.6, exported as plain files. Whether the fault is in its export or in how we set it up, we don't know.

**Where to look first:** Windows, maybe. `docs.yml` builds the site on a Windows PC at GitHub, where the parts of a path are separated by `\`. If Next.js turns only `/` into dots, that would give just these names (inference, not tested). Build the site once on Linux and compare the names. If they come out with dots there, building on Linux fixes it, and the bug is one to report to Next.js.
