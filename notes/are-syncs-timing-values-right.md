---
title: Are sync's timing values right?
kind: item
about: [sync/cockpit-stream, sync/engine/readings]
date: 2026-10-25
type: question
status: new
minor: true
code: [src/platform/cockpit-stream/src/lib.rs, src/platform/cockpit-stream/src/order.rs, src/engines/sync-engine/src/events.rs]
---

The 50ms hold, the 2s gap, and the 3s and 30s of the driven-entry test are still the first guesses.

| Value | Where | What it trades |
| --- | --- | --- |
| 50ms between sends of one entry | `HOLD_FOR` | Smoothness of a lever against messages |
| 2s at most between two replayed messages | `GAP_CAP` | Time for a cockpit to catch up with itself against the length of a replay |
| 3s windows for 30s | `DRIVEN_EVERY`, `DRIVEN_WINDOWS` | How fast a bad entry is stopped against stopping a good one |

Recordings of real flights would tune all three.
How often a pilot flying changes shared entries during a cut decides how long its replay takes, and nobody has looked.
