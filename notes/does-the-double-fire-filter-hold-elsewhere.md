---
title: Check whether the sim's second report of an input event stays within 3 frames in other aircraft and below 20 fps
kind: item
about: [sync/engine/events, sim/input-events]
date: 2026-11-09
type: check
state: new
needs: [sim]
code: [src/engines/sync-engine/src/events.rs]
---

[Measured](does-the-sim-report-an-input-event-twice.md) in the PA-24 down to 20 fps, and seen once in the A220.

Below 5 fps both reports get through by design, since a frame is longer than the filter's 200ms.
