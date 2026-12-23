---
title: The hover on no value leaves out a case
about: [profile-extension/sync-log]
date: 2026-12-23
type: bug
status: new
minor: true
code: [src/apps/profile-extension/src/words.ts]
---

In the [Sync log](../../parts/profile-extension/sync-log.md), hovering `no value` says "This event entry's write sets a variable, but the firing carried no value, so the engine had nothing to write." A row ends this way in one more case: when the write calculates with the event's value, even if what it sends is an event. An author with such a write would look for a variable that isn't there.

[What does a row in the Sync log show?](../how-it-works/what-does-a-row-in-the-sync-log-show.md) has both cases. The engine decides it in `src/engines/sync-engine/src/events.rs`. A definition takes at most 34 words, which the words' test checks. We found this by reading the code on 2026-12-23.
