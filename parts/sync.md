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

A profile lists what to sync in an aircraft, one entry for each switch, knob, lever, or event ([what an entry says](../notes/what-does-a-profile-entry-tell-the-sync-engine.md)).
Three pieces of code carry an entry's change from one cockpit to the others, and [one change traced end to end](../notes/how-does-a-change-reach-the-other-cockpits.md) shows them at work:

| Part | Its job | Code |
| --- | --- | --- |
| [The sync engine](sync/engine.md) | Decides what each reading, arrival, and frame means for the profile's entries | `src/engines/sync-engine/` |
| [The cockpit stream](sync/cockpit-stream.md) | Carries every cockpit message between PCs in one order, and replays what a cut link missed | `src/platform/cockpit-stream/` |
| [State sync](sync/state-sync.md) | Joins the engine to the sim, the stream, and the session | `src/features/state-sync/` |

[Catch-up](sync/catch-up.md) runs across all three: it brings a cockpit that missed changes to the pilot flying's state.

Two words come up in every note here.
The **flying machine** is the PC of the pilot flying, and a **following machine** is any other crew member's.

Sync doesn't carry the aircraft's position, yoke, rudder, or brakes, which the flight model's samples do.
Presses on a display travel on the cockpit stream, but pointer sync makes and plays them.
