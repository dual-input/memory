---
title: Sync keeps the crew's cockpits the same, so what one pilot changes also changes in every other cockpit
kind: overview
name: Sync
also: [cockpit sync]
date: 2026-12-17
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
