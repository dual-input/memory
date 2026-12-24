---
title: A module that never went live loses its maker on Discord
about: [profiles/submission-bot]
date: 2026-12-24
type: bug
status: new
minor: true
code: [src/bot/src/submissions.ts, src/bot/src/posts.ts]
---

When a new module's first submission is withdrawn or closed, the card at the top of its Discord post is drawn again without its maker. A module is a file several aircraft profiles share. The post's title still has the maker, as "GNS 530 · Asobo".

The [submission bot](../../parts/profiles/submission-bot.md) keeps the maker of a submitted profile, but not of a module (`newSubmission` and `readOf` in `submissions.ts`). Modules got makers on 2026-12-08, after that was written.

We found it by reading the code on 2026-12-24.
