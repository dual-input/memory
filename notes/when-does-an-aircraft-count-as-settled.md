---
title: An aircraft counts as settled 30s after Ready to fly, or at once when the core started after that
kind: how it works
about: [sync/catch-up, sim/loading]
date: 2026-10-23
code: [src/engines/sync-engine/src/lib.rs, src/features/state-sync/core/src/lib.rs]
---

An aircraft that just loaded goes on restoring its own switches.
Until it has settled, a pilot can't press Ready, and their catch-up doesn't end, since a restored switch looks just like one the pilot moved.

The 30s (`SETTLE`) counts from the click on Ready to fly, which state sync sees as the move from the stage Ready to fly to Flying:

| | Settled |
| --- | --- |
| Ready to fly came after the profile loaded | 30s after it |
| The profile loaded later, as in a session started mid-flight | 30s after the same click, so usually at once |
| The core found the sim already flying, as after a core restart | At once, since nothing reloaded |
| The flight loads twice | 30s after the last one |

A restore later than 30s syncs like a pilot's change: it wins, and moves that control in every cockpit.
[Why we took that trade](why-does-settling-take-30-seconds.md).

The bench sets the development setting `state-sync.settle-ms` to 0, so its scenarios don't wait.
