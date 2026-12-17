---
title: A catch-up writes each entry in the order the flying machine's cockpit first took the value it holds now
kind: how it works
about: [sync/catch-up]
date: 2026-10-16
code: [src/engines/sync-engine/src/state.rs]
---

Order matters where one control only works once another is set.
Say the pilot flying turned the battery on, started the APU, then cycled the battery off and on.
The battery first took "on" before the APU did, so it's written first.

The engine remembers, for each entry, when the cockpit first took each of its last 16 different values (`HISTORY`).
`Engine::give` sorts by that.
Values held since the profile loaded go first.

- A switch has a few values, so its order is exact.
- A lever that comes back to a value older than its last 16 counts from the return, and nothing is known to depend on a lever's exact position.
- A drifting entry goes last, since each reading is a new value.

Every PC keeps its own history, so one that takes control already has it.

[Why this order](why-does-a-catch-up-use-the-order-values-were-first-taken.md).
