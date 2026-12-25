---
title: Why do the docs have the sections they do?
about: [docs]
date: 2026-12-13
rests_on: [what-does-research-say-about-writing-docs]
code: [docs/meta.json, docs/glossary.yaml, src/docs-site/lib/source.ts]
---

Because pilots and the people who write aircraft profiles need almost nothing in common, so docs.dualinput.app is split by who's reading. How Dual Input works inside has one section for everyone who's curious, and working on its code has another.

| Section | For | Holds | Today |
| --- | --- | --- | --- |
| Pilots | People who fly with Dual Input | Using it, from installing it to sending a bug report | [13 pages](why-are-the-pilots-pages-arranged-as-they-are.md) |
| Profile authors | People who write a profile, the file that says what to sync in one aircraft | Writing one, testing it, and getting it to every pilot | [Done for now](why-are-the-profile-authors-pages-arranged-as-they-are.md) |
| How things work | Curious pilots, authors who want to go deeper, and developers | How Dual Input is built | [One page, saying it's still being written](../items/write-how-things-work.md) |
| Contributing | Developers of Dual Input's code | Setting up a PC, building, testing, and getting a change merged | [Nothing yet](../items/write-contributing.md), so it doesn't show |

We settled the four on 2026-11-21 (user). The third was first called Inside Dual Input. It was renamed the next day because "inside" wasn't clear enough, and How things work won over "Dual Input internals" (user, 2026-11-22).

## Why by reader

- **What they need beforehand differs too much.** A pilot knows the sim, and nothing about code. An author has to know what a variable is. Damian Romero, writing about [what Diátaxis is missing](https://d-romero.com/blog/what-diataxis-is-missing/), a popular way to sort docs into four kinds of page, says to split by audience first when two audiences are that far apart. That's one writer's experience and not something measured, as [much of the advice on writing docs](../findings/what-does-research-say-about-writing-docs.md) is.
- **A link from our apps lands a pilot among pilots' pages.** FlyByWire's docs keep pilots and contributors apart in the same way.
- **One section explains how it works to everyone.** Had it been a section for developers, a curious pilot would have been left with our own notes, which were written for AI agents and hold far more than a person needs (user, 2026-11-21).

How each section is arranged inside was left to that section, since their readers come for different things (user, 2026-11-21).

## What sits above the sections

- **The glossary,** at `/glossary`, because pages in every section open its definitions when a reader points at a word.
- **Send a bug report,** at `/send-a-bug-report`, because authors and developers report bugs too, and the steps are the same for anyone (user, 2026-11-26). The Pilots sidebar keeps a link to it. The Profile authors' has none, since that sidebar is crowded and the docs' home page shows the page (user, 2026-12-13).

The Pilots' link opens the heading "Sending the log", not the top of the page, and that's on purpose. The site shows a page with the sidebar that lists its exact address first, so a plain link would give a page of the top level the Pilots sidebar. On Send a bug report itself, `neighbors` in `src/docs-site/app/(docs)/[[...slug]]/page.tsx` leaves that link out of the previous and next cards, because the page once showed itself as its own previous page. The last Pilots page keeps it as its next card.

## What isn't written yet

A section with no pages shows one that says we're still writing it, and links to our Discord for questions (user, 2026-11-29). The site leaves an empty section out of its menu, and one that shows tells a reader what's coming. A single page that isn't written has its place in the sidebar, with a working title and a box that says it's coming soon.

## When two sections need the same thing

It lives in one of them. The other links to it, or says it again as deep as its own reader needs, and we decide that case by case.

Some examples: the pilots' [What syncs](https://docs.dualinput.app/pilots/what-syncs) says that a profile decides what moves, and the authors' pages say how. [Catching up](https://docs.dualinput.app/pilots/catching-up) tells a pilot what comes back after a crash, and How syncing works tells an author why a value comes back and an event doesn't.

## How a page keeps up with the code

Each page lists, under `sources` at its top, the code and the notes it was written from. A change that makes a page wrong also corrects it, and you find the page by searching `docs/` for the path of the file you changed (user, 2026-11-21).

- **The site doesn't build if a listed path is gone** (`src/docs-site/lib/source.ts`). A web address isn't checked, and the notes of this memory are listed by their address on GitHub. So a note that's renamed leaves a dead source, and nothing says so.
- **Nothing notices a page that's gone stale.** A path that still exists says nothing about whether the page is still right, so it takes whoever makes the change to look.
- **Where a source and the code disagree,** the page says what the code does, since that's what the reader gets.

As of 2026-12-25, one page still lists a page of our old record, in `record/`: Find variables and events. Point it somewhere else before `record/` goes, or the site stops building.

## What the parts are called

Every page uses the names our apps use, and a page for developers gives the code's name once, beside it (user, 2026-11-22):

| On every page | In the code |
| --- | --- |
| the Dual Input service | the core |
| the Windows helper | the core helper |
| the tray app | the desktop app |

A pilot only ever meets the first names, and a developer meets the second, so mixing them makes one program read as two. The glossary has both. The docs' home page still says "core", and should say the Dual Input service.
