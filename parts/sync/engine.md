---
title: The sync engine decides what every change in a cockpit means and what to write, for one loaded profile
kind: overview
name: Sync engine
date: 2026-12-17
code: [src/engines/sync-engine/]
---

The sync engine is the part of Dual Input that decides what every change in a cockpit means and what to write. When a switch moves, it works out whether a pilot moved it or Dual Input did, and whether to send it to the crew. When a crew member's change arrives, it works out how to make the same change here, then checks that it worked if the control can be read.

Each pilot's PC runs its own engine for the loaded profile, the file that says how to read and write an aircraft's controls. The engine only decides. [State sync](../../parts/sync/state-sync.md) connects it to the simulator, and the [cockpit stream](../../parts/sync/cockpit-stream.md) carries changes between the PCs. All three are part of [Sync](../../parts/sync.md).

## Start here

- [What does a profile entry tell the sync engine?](../../notes/what-does-a-profile-entry-tell-the-sync-engine.md)
- [Why does the sync engine do no I/O?](../../notes/why-does-the-sync-engine-do-no-io.md) It never touches the sim or the network itself.
- [How fast is the sync engine?](../../notes/how-fast-is-the-sync-engine.md)

## What it decides

- [Readings](../../parts/sync/engine/readings.md): whether a new value is a pilot's change or the result of Dual Input's own write.
- [Who sends](../../parts/sync/engine/who-sends.md): whose change goes out, whose is put back, and which of two wins.
- [Writes](../../parts/sync/engine/writes.md): how to set a control, when to wait, and whether it worked.
- [Events](../../parts/sync/engine/events.md): controls that have no value, only a moment when something happens.
- [Shadow values](../../parts/sync/engine/shadow-values.md): controls whose value can't be read, so Dual Input counts it.

It also decides [when an aircraft has settled](../../notes/when-does-an-aircraft-count-as-settled.md) after loading, and [the order a catch-up writes in](../../notes/in-what-order-does-a-catch-up-write.md).

## In the code

The code is in `src/engines/sync-engine/src`:

| File | What it holds |
| --- | --- |
| `lib.rs` | The calls state sync makes, what they take and return, and the rule for settling |
| `state.rs` | Controls with a value: readings, writes and their checks, which change wins, shadow values, and catch-up |
| `events.rs` | Controls with only a moment, what keeps a press from applying twice, and the test for a control the aircraft drives itself |
| `runs.rs` | A write in progress: its actions and the time between them |
| `script.rs` | Write functions, the JavaScript in a profile |
| `once.rs` | One write on its own, for an author trying out an entry |

[How is sync tested?](../../notes/how-is-sync-tested.md) covers its tests.
