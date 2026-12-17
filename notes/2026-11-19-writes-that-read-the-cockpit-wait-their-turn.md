---
title: Writes that read the cockpit wait their turn
kind: change
about: [sync/engine/writes]
date: 2026-11-19
commits: [927c2f7c]
code: [src/engines/sync-engine/src/state.rs]
---

A toggle, a stepping write, or a write function waits for another entry's write to read back.

Altitude hold and vertical speed mode, changed together on one PC, undid each other on the other ([why](why-do-writes-that-read-the-cockpit-wait-in-the-engine.md)).

On the bench, the case fails with the wait taken out and passes with it.

**Watch for:** a control that follows up to 1.5s late, or a catch-up that takes many seconds. Both mean a write ahead of it never landed, which the log names.
