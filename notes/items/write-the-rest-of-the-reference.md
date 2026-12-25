---
title: Write the rest of the Reference
about: [docs, profile-extension]
date: 2026-12-17
type: feature
status: later
project: profile-authors-docs
---

Three pages are missing from the part of the docs where profile authors look things up: Profile fields, Sync log words, and Errors. The Functions page is done. Authors can manage without the three for now, because the VS Code extension explains fields and Sync log words on hover and shows each error where it happens. AI tools will read these pages as the description of the format, though, so they have to be complete and exact.

- **Profile fields** lists every field a profile can have. Its text would come from the descriptions the extension [shows on hover](../how-it-works/what-does-a-hover-show-in-a-profile.md), which are in the profile engine and need work first (user, 2026-12-06). Most are in `src/engines/profile-engine/src/blocks.rs`. Those of `displays`, `checklist`, `seats`, `location`, and `deadband` are in `features/` beside it. It's also the one place for what the other pages leave out: how `wrap`, `range`, and `step` work, the fields that count events (`inc`, `dec`, `set`, and `count` under `read:`), and maybe `pace`.
- **Sync log words** explains the words in [the Sync log](../how-it-works/what-does-a-row-in-the-sync-log-show.md), the extension's panel that shows what Dual Input did with each change. They're in `src/apps/profile-extension/src/words.ts`.
- **Errors** has an entry for each error an author can get, under the code the editor shows with it. The messages are in the code, but each one's cause and fix still need writing. [What fails a profile's load?](../how-it-works/what-fails-a-profiles-load.md) lists the checks.

A fourth page was planned, "Variables, events, and functions", built from the comments in `src/engines/profile-engine/levels/1/declarations.d.ts`. The Functions page, written by hand since, has an entry for every call a profile can use, so the fourth is probably not needed. What's left to settle is whether Functions stays written by hand.

## What each entry is like

The Reference is a book to look things up in, organized by the thing. Each entry stands on its own: what it does, when to use it, how it's written, a short example, and what to watch for (user, 2026-12-10). It covers [the newest level of the format only](../decisions/why-are-the-profile-authors-pages-arranged-as-they-are.md#why-reference-covers-one-level-of-the-format).

It leaves out:

- the sim's own variables, units, and events, whose lists in the SDK the sidebar links to
- what an author never writes, such as the file we build from a profile, and the commands that build it
- how Dual Input works inside
- anything that isn't built yet

The site still has `<Fields>`, a framed list made for an earlier page of fields, and it would suit Profile fields.

## Settle first where the words live

The direction we were leaning, from a question of the user's on 2026-12-10, is to keep the descriptions only in the docs, in a structured file as the glossary is:

- The extension's hovers take each one's first line.
- The engine keeps the facts: each field's name, type, and default.
- A check fails the build when the docs and the engine disagree.
- The descriptions come out of the format's own files, `profile.json` and `declarations.d.ts`. From 1.0, those are frozen at each release, so words kept in them couldn't be improved later.

This changes the language server, the extension's build, and the docs site together, so it's part of this work and not a small fix before it.

## Links that wait for these pages

All on Reading and writing, and all still missing on 2026-12-25:

| Where | Links to |
| --- | --- |
| The box "Why functions like `A()` and `L()`, and not calculator code (RPN)?", as its last line | The reasons in full, wherever they end up (user, 2026-12-08) |
| Event entries, and Shadow values | Their entries in the Reference |

Before adding them, weigh one link to the Reference over several. Links scattered through the lists can make that page look messy (user, 2026-12-10).

Two more links were waiting for pages that exist now, so they can go in at any time. On What's in a profile, the table's `displays` row, and the line about it further down, can link to Displays. The table's `state` row can link to Reading and writing.
