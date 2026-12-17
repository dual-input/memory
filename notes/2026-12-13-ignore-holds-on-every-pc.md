---
title: "`ignore` holds on every PC"
kind: change
about: [sync/engine/events]
date: 2026-12-13
commits: [e8db19bd]
code: [src/engines/sync-engine/src/events.rs, src/engines/sync-engine/src/runs.rs]
---

An entry's `ignore` also starts when the engine writes the entry, not only when its pilot changes it.

A replayed press could set its consequence off on the second PC, which then sent that back as its own pilot's press.

It was found while writing the docs page about side effects, by reading the code to check the page.
No published profile uses `ignore`, so no crew met it.

**Watch for:** a press of an ignored event that goes nowhere, within 1s of a crew member's change to the entry that ignores it.
