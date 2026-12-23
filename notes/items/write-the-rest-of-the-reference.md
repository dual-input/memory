---
title: Write the rest of the Reference
about: [docs, profile-extension]
date: 2026-12-17
type: feature
status: later
project: profile-authors-docs
---

Three pages are missing from the part of the docs where profile authors look things up: Profile fields, Sync log words, and Errors. The Functions page is done. Authors can manage without the three for now, because the VS Code extension explains fields and Sync log words on hover and shows each error where it happens. AI tools will read these pages as the description of the format, though, so they have to be complete and exact.

- **Profile fields** lists every field a profile can have. Its text would come from the descriptions the extension shows on hover, which are in the profile engine (`src/engines/profile-engine`) and need work first.
- **Sync log words** explains the words in [the Sync log](../how-it-works/what-does-a-row-in-the-sync-log-show.md), the extension's panel that shows what Dual Input did with each change. They're in `src/apps/profile-extension/src/words.ts`.
- **Errors** has an entry for each error an author can get, under the code the editor shows with it. The messages are in the code, but each one's cause and fix still need writing.

The outline named below lists a fourth page as waiting, "Variables, events, and functions", so settle whether the finished Functions page already covers it.

Settle first where the fields' descriptions live. The direction we were leaning is to keep them only in the docs, in a structured file as the glossary is, with the extension's hovers taking each one's first line and a check that fails the build when the docs and the engine disagree. From 1.0, the format's files are frozen at each release, so words kept in them couldn't be improved later. This changes the language server, the extension's build, and the docs site together, so it's part of this work and not a small fix before it.

The decisions so far are in `record/areas/docs/profile-authors-outline.md`, under the Reference. Further down, "Links to add once their pages exist" lists the links from other pages that wait for the Reference.
