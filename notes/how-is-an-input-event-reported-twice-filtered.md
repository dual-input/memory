---
title: An input event reported again with the same value within 3 frames and 200ms is dropped, since the sim reports some twice
kind: how it works
about: [sync/engine/events, sim/input-events]
date: 2026-10-05
code: [src/engines/sync-engine/src/events.rs]
---

The sim [reports some input events twice, one frame apart](does-the-sim-report-an-input-event-twice.md), and a toggle that crossed twice would undo itself.

The second report has the same name and value, so it's dropped when it comes within both 3 frames and 200ms of the first.
The 200ms is there for slow frame rates: a real repeat came 261ms after its first, and 3 frames at 10 fps would reach it.

Below 5 fps one frame is longer than 200ms, so both reports get through.

It applies only to `B:` names, for an event entry and for one that counts.
