---
title: Catch-up crawls when writes don't land
kind: item
about: [sync/catch-up, sync/engine/writes]
date: 2026-11-23
type: bug
status: later
minor: true
code: [src/engines/sync-engine/src/state.rs]
---

A catch-up takes about 1.5s more for each write that never lands with a toggle, steps, or a function behind it.
Each write that decides from readings [waits out the check](when-does-a-write-wait.md) of one that never lands before it.
A catch-up whose 33 writes all missed took 24.6s and 26.1s, with a stand-in sim that takes none of the 58P's writes.
On the bench, a catch-up whose writes all land ends in about a third of a second.

In a real aircraft it takes a run of writes that don't land, such as behind a dead electrical bus.

The user took this as a known limit on 2026-11-23.
