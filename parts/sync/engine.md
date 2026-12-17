---
title: The sync engine decides what every change in a cockpit means and what to write, for one loaded profile
kind: overview
name: Sync engine
also: [sync-engine]
date: 2026-12-17
code: [src/engines/sync-engine/]
---

One `Engine` runs for each loaded profile on each PC.
It takes a reading, an arrival, or one of the sim's frames, and answers with a list of things to do (`Out`), which state sync carries out.
It never touches the sim, the network, or a clock itself ([why](../../notes/why-does-the-sync-engine-do-no-io.md)).

- [Readings](engine/readings.md): which readings are a pilot's change, and which are our own write coming back.
- [Writes](engine/writes.md): how a value gets into the aircraft, when it waits, and how it's checked.
- [Who sends](engine/who-sends.md): whose change counts when two collide, and what happens to a change a PC may not send.
- [Events](engine/events.md): entries that fire rather than hold a value.
- [Shadow values](engine/shadow-values.md): controls no variable shows, tracked by counting.

| File | Holds |
| --- | --- |
| `lib.rs` | The calls state sync makes, the types they take and give, and the settle rule |
| `state.rs` | State entries: readings, writes, the conflict rule, the check, shadow values, giving and taking a catch-up |
| `events.rs` | Event entries, tokens, `ignore`, the double-fire filter, and the test for an entry the aircraft drives |
| `runs.rs` | A write in progress: its actions, their spacing, and its end |
| `script.rs` | Write functions in their sandbox |
| `once.rs` | One write outside a sync, for the profile extension's Run and its preview |

[How it's tested](../../notes/how-is-sync-tested.md) lists its tests, the bench's, and the ones in the sim.
