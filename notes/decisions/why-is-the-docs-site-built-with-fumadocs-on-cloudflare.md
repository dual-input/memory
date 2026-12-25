---
title: Why is the docs site built with Fumadocs, on Cloudflare?
about: [docs]
date: 2026-12-06
rests_on: []
code: [src/docs-site, .github/workflows/docs.yml]
---

The user, who runs Dual Input, liked how Fumadocs looks, and Cloudflare hands out a site of plain files for free. Fumadocs is a toolkit that turns pages of Markdown into a docs site. It builds ours, docs.dualinput.app, from the pages in `docs/`, with Next.js, a framework for websites (user, 2026-11-21).

## Why Fumadocs

We looked at four tools, and the look decided it. Synaptic's docs for their A220 use Fumadocs too.

| Tool | Built on | |
| --- | --- | --- |
| **Fumadocs** | Next.js and React | The look the user picked. Our apps are written in React too |
| Starlight | Astro | The user preferred Fumadocs' look |
| Docusaurus | React | The same |
| VitePress | Vue | The same, and Vue would be a second framework beside React |

What it costs us:

- **Next.js has to be kept up to date,** and it's a lot of framework for a site of plain files. If that gets to be too much, Fumadocs also runs [on React Router](https://www.fumadocs.dev/docs/manual-installation/react-router).
- **A second version of Tailwind CSS,** which does the styling. Fumadocs supports [only version 4](https://www.fumadocs.dev/docs/ui/theme), and [our apps are on 3](why-does-the-kit-use-tailwind-3-through-a-preset-of-our-own.md). So the site can't use the apps' stylesheet, or the components that need it. It takes their colors from the same file, `src/packages/ui/palette/palette.ts`.

## Why Cloudflare

A repository gets one site on GitHub Pages, and at the time ours was serving the profiles, the files that tell Dual Input how each aircraft's controls work. The docs would have needed a second repository, and a key to write to it. They've [moved out since](why-do-the-profiles-have-a-repository-of-their-own.md), but there's no reason to go back.

At Cloudflare, the docs go up with the same tool as [our backend](why-is-the-backend-a-cloudflare-worker-on-d1.md). No code of ours runs there. Cloudflare only hands out the files, and [doesn't bill for that](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/).

## Why docs.dualinput.app and not dualinput.app/docs

The main address is for a homepage, which comes later. With its own address, each of the two can be built and redesigned as it likes, and no docs page ever moves. The profiles and the backend have addresses of their own too. The price is two sites that have to link to each other. If we ever want one, Cloudflare can redirect the old addresses.

**Pages have to stay where they are.** Dual Input links to them, mostly from places that we can't change once they're out:

| Who links | To |
| --- | --- |
| The take-control button, while the connection is down | `/pilots/who-flies#taking-control-while-the-connection-is-down` |
| The VS Code extension's Sync log | `/profile-authors/functions#expect` |
| The bot that takes new profiles, which waits for no release, so this link can change any time | `/profile-authors` |
| Our tools for AI agents | `/llms.txt` |

The site has no redirects today (from the code), so if you move or rename a page or one of those headings, add one, or change the link and accept that older releases miss.

## What it means for the code

- **Two folders.** `docs/` has the pages, and `src/docs-site/` the site, with its own Next.js and Tailwind, each fixed to an exact version.
- **Search runs in the reader's browser,** over an index that's written when the site is built, since there's no server to ask.
- **A workflow of its own.** A page that fails to build holds up neither the backend nor a release. [How do the backend and the docs go live?](../how-it-works/how-do-the-backend-and-the-docs-go-live.md) has how it runs, and why it doesn't wait for our tests.
- **It needs the network.** The list of supported aircraft comes from [the profiles' own site](../how-it-works/what-does-the-profiles-index-list.md), so the docs also build once a day to keep it fresh.
- **The build is the check.** It fails if a page names a source, a glossary word, a place in our apps, or a picture that doesn't exist. A source that's a web address isn't checked.
- **AI tools get the pages as text.** The build writes a Markdown copy of each page, and `llms.txt`, a list of them all. AI tools connected to Dual Input [are told where it is](../changes/2026-12-17-ai-tools-find-the-docs.md).

## What we decided and haven't built

A pull request that changes the docs should build the site, so that a mistake in someone's fix shows before it's merged (user, 2026-11-21). No such job exists. `ci.yml` never builds the site, so such a mistake shows only after the merge. The site then stays as it was until it's fixed.

## History

- 2026-12-06: The site built only on a push, with the list of aircraft read from the profiles in our own repository. The profiles then moved to a repository of their own.
