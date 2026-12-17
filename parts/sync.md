---
title: Sync keeps the crew's cockpits the same, so what one pilot changes also changes in every other cockpit
kind: overview
name: Sync
also: [cockpit sync]
date: 2026-12-17
replaces:
  - record/areas/sync/02-live-sync.md
  - record/areas/sync/03-catch-up.md
  - record/areas/sync/04-order-and-recovery.md
  - record/areas/sync/05-units.md
  - record/areas/sync/log.md
  - record/decisions/039-cut-link-replays-others-late-join.md
  - record/decisions/040-catch-up-first-final-value-order.md
  - record/decisions/041-core-crash-comes-back-as-late-joiner.md
  - record/decisions/042-vector-clock-records-what-applied.md
  - record/decisions/043-driven-entries-and-putting-back.md
  - record/decisions/048-settled-30s-after-ready-to-fly.md
  - record/decisions/061-catch-up-order-kept-in-memory.md
  - record/decisions/064-write-function-at-limit-stops-its-entry.md
---

Sync keeps the crew's cockpits the same: when one pilot moves a switch, knob, or lever, it also moves in every other cockpit. Each pilot runs their own copy of the aircraft in their own simulator, so without Sync, a switch flipped in one would stay where it was in the others.

Sync covers the controls named in the aircraft's profile, a file that says how to read and write each one. It can't restore what a profile can't read, such as the page many displays show or a route typed into the flight computer. Presses on a cockpit display cross in the same stream as Sync's changes, but another part of Dual Input, pointer sync, makes and plays them. The aircraft's movement through the air is sent separately.

## Start here

- [How does a change reach the other cockpits?](../notes/how-does-a-change-reach-the-other-cockpits.md) follows one switch from start to finish.
- [Why do changes cross as values?](../notes/why-do-changes-cross-as-values.md) gives the choice the design rests on.
- [What does a pilot see of Sync?](../notes/what-does-a-pilot-see-of-sync.md)
- [How is sync tested?](../notes/how-is-sync-tested.md)

## The parts of Sync

- [The sync engine](../parts/sync/engine.md) decides what to send, what to write, and whether a write worked.
- [The cockpit stream](../parts/sync/cockpit-stream.md) carries changes between the PCs and keeps them in order.
- [State sync](../parts/sync/state-sync.md) connects the engine to the simulator and the stream.
- [Catch-up](../parts/sync/catch-up.md) brings a cockpit up to date when preflight ends, and when its pilot joins late or comes back after a restart.

How each aircraft behaves is under [aircraft](../parts/aircraft.md), and how the simulator behaves is under [the sim](../parts/sim.md).
