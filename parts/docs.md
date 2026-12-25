---
name: Docs
also: [documentation, docs site]
date: 2026-12-25
code: [docs, src/docs-site]
---

Dual Input's documentation is a website, docs.dualinput.app, for the pilots who fly with Dual Input and the people who help build it.

It has a section for each kind of reader:

- **Pilots** covers using Dual Input, from installing it to sending a bug report.
- **Profile authors** covers writing and testing a profile, the file that tells Dual Input what to sync in one aircraft. It's done for now (user, 2026-12-25), except for the pages listed below.
- **How things work** will explain how Dual Input is built. For now, its one page says we're still writing it.
- **Contributing,** for people who change Dual Input's code, is planned and has no pages yet.

The pages are `.mdx` files in `docs/`, and the site that shows them, built with Fumadocs, is in `src/docs-site/`. Each page lists the code and notes it was written from under `sources` at its top, so a change to one of those can be followed to the pages it makes wrong. Pictures of our apps are rendered from made-up sessions by `tools/screenshots.ts`, not taken by hand.

## You're about to change a page

Read `docs/AGENTS.md` first, the writing guide. Then look up what the page itself can't tell you:

- [Why are the pilots' pages arranged as they are?](../notes/decisions/why-are-the-pilots-pages-arranged-as-they-are.md) Which page owns what, and what was taken off on purpose.
- [Why are the profile authors' pages arranged as they are?](../notes/decisions/why-are-the-profile-authors-pages-arranged-as-they-are.md)
- [What did we keep out of each profile authors' page?](../notes/decisions/what-did-we-keep-out-of-each-profile-authors-page.md)
- [Why do the docs have the sections they do?](../notes/decisions/why-do-the-docs-have-the-sections-they-do.md) Also what our programs are called, and how a page keeps up with the code.

## How pages get written

- [How do we write a docs page?](../notes/decisions/how-do-we-write-a-docs-page.md)
- [What goes wrong when agents draft docs pages?](../notes/findings/what-goes-wrong-when-agents-draft-docs-pages.md)
- [What does research say about writing docs?](../notes/findings/what-does-research-say-about-writing-docs.md)

## The site

- [How do the backend and the docs go live?](../notes/how-it-works/how-do-the-backend-and-the-docs-go-live.md)
- [How are the pictures of our apps made?](../notes/how-it-works/how-are-the-pictures-of-our-apps-made.md)
- [Why is the docs site built with Fumadocs, on Cloudflare?](../notes/decisions/why-is-the-docs-site-built-with-fumadocs-on-cloudflare.md)
- [Why do words and places in the docs explain themselves on hover?](../notes/decisions/why-do-words-and-places-in-the-docs-explain-themselves-on-hover.md)
- [Why do the docs have a light mode when the apps don't?](../notes/decisions/why-do-the-docs-have-a-light-mode-when-the-apps-dont.md)
- [What does a link to a docs page show?](../notes/decisions/what-does-a-link-to-a-docs-page-show.md)

## Still to write

- **For profile authors:** [Find variables and events](../notes/items/write-find-variables-and-events.md), [the rest of the Reference](../notes/items/write-the-rest-of-the-reference.md), and [Coming from FS Copilot](../notes/items/write-coming-from-fs-copilot.md).
- **Whole sections:** [How things work](../notes/items/write-how-things-work.md) and [Contributing](../notes/items/write-contributing.md).
- **For pilots:** [four pages we took off the site](../notes/decisions/why-are-the-pilots-pages-arranged-as-they-are.md#pages-we-took-off-the-site), which come back once pilots ask for them.

## History

- 2026-12-25: It said that why the sections are arranged as they are, and how pages get written, was still in our old record. Both have notes here now.
