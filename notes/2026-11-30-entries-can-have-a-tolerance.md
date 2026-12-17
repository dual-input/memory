---
title: Entries can have a tolerance
kind: change
about: [sync/engine/readings]
date: 2026-11-30
commits: [739101b3]
code: [src/engines/sync-engine/src/state.rs]
---

An entry can have a tolerance, so a value that drifts by itself isn't sent all flight.

Made for the C172's heading indicator and for fuel ([how it works](how-does-a-tolerance-work.md)).

Two things changed for entries without one as well:

- A write function sees, as its own entry in `state`, where its last write will land rather than the last reading.
- After another entry's write brought a waiting toggle's value, the pilot's own next change is heard. It had been taken for the same thing.

Its checks in the sim [haven't run](does-a-following-c172s-card-hold-still.md).
