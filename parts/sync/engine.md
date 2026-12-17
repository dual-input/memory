---
name: Sync engine
date: 2026-12-17
code: [src/engines/sync-engine/]
---

The sync engine is the part of Dual Input that decides what every change in a cockpit means, and what to write to the controls to keep the crew's cockpits the same.

When a switch moves, the engine works out whether a pilot moved it or Dual Input did, and whether to send it to the crew. When a crew member's change arrives, it works out how to make the same change here, then checks that it worked if the control can be read.

Each pilot's PC runs its own engine for the loaded profile, the file that says how to read and write an aircraft's controls. The engine only decides. [State sync](state-sync.md) connects it to the simulator, and the [cockpit stream](cockpit-stream.md) carries changes between the PCs. All three are part of [Sync](../sync.md).

## Start here

- [What does a profile entry tell the sync engine?](../../notes/how-it-works/what-does-a-profile-entry-tell-the-sync-engine.md)
- [Why does the sync engine do no I/O?](../../notes/decisions/why-does-the-sync-engine-do-no-io.md) It never touches the sim or the network itself.
- [How fast is the sync engine?](../../notes/findings/how-fast-is-the-sync-engine.md)

## What it decides

- [Readings](engine/readings.md): whether a new value is a pilot's change or the result of Dual Input's own write.
- [Who sends](engine/who-sends.md): whose change goes out, whose is put back, and which of two wins.
- [Writes](engine/writes.md): how to set a control, when to wait, and whether it worked.
- [Events](engine/events.md): controls that have no value, only a moment when something happens.
- [Shadow values](engine/shadow-values.md): controls whose value can't be read, so Dual Input counts it.

It also decides [when an aircraft has settled](../../notes/how-it-works/when-does-an-aircraft-count-as-settled.md) after loading, and [the order a catch-up writes in](../../notes/how-it-works/in-what-order-does-a-catch-up-write.md).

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

[How is sync tested?](../../notes/how-it-works/how-is-sync-tested.md) covers its tests.
