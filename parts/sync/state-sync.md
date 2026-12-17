---
title: State sync is the feature that joins the sync engine to the sim, the cockpit stream, and the session
kind: overview
name: State sync
date: 2026-12-17
code: [src/features/state-sync/]
---

State sync is the part of Dual Input that makes a switch, knob, or lever one pilot moves also move in the other pilots' cockpits. It connects the parts that do the work:

- The [sync engine](../../parts/sync/engine.md) decides what to send and what to write, but never touches the sim or the network itself.
- The sim reports what moved, and takes the writes.
- The [cockpit stream](../../parts/sync/cockpit-stream.md) carries changes between the pilots' PCs.
- The session says who's flying and whether the flight has started.

State sync starts an engine when an aircraft's profile loads. A profile is the file that says how to read and write its controls. State sync then passes the engine everything that happens, and carries out what the engine answers. It also tells the pilot when a control couldn't be synced. It's one part of [Sync](../../parts/sync.md), which keeps the crew's cockpits the same.

## Using it

- [What does a pilot see of sync?](../../notes/what-does-a-pilot-see-of-sync.md)
- [How long does loading a profile take?](../../notes/how-long-does-loading-a-profile-take.md) About a millisecond for the Baron 58P's.

## Reaching the sim

- [How does state sync reach the sim?](../../notes/how-does-state-sync-reach-the-sim.md) Start here for how each kind of control is read and written.
- [Why do events and presets go as calculator code?](../../notes/why-do-events-and-presets-go-as-calculator-code.md) It worked for all three kinds, where the SDK's functions and SimConnect didn't.
- [Why does one panel hear every `H:` event?](../../notes/why-does-one-panel-hear-every-h-event.md) So that each one counts once.

To follow one switch through all the parts, read [how a change reaches the other cockpits](../../notes/how-does-a-change-reach-the-other-cockpits.md). The code is in `src/features/state-sync`. In its `core/src` folder, `lib.rs` has what it registers and each handler, `watch.rs` sets up what the engine watches, `carry.rs` carries out the engine's answers, and `notices.rs` has the "Couldn't sync" card.
