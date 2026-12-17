---
title: Are sync's timing values right?
about: [sync/cockpit-stream, sync/engine/readings]
date: 2026-10-25
type: question
status: new
minor: true
code: [src/platform/cockpit-stream/src/lib.rs, src/platform/cockpit-stream/src/order.rs, src/engines/sync-engine/src/events.rs]
---

Three timing rules in sync still use the values we first guessed. None has been tuned against real flights.

| Rule | Value | What it trades | In the code |
| --- | --- | --- | --- |
| A control that keeps moving, such as a lever, [is sent at most this often](../how-it-works/how-are-cockpit-messages-spaced.md#how-often-a-pc-sends) | Every 50ms | Smooth movement in the other cockpit against the number of messages | `HOLD_FOR` |
| When missed changes are [replayed after a lost connection](../how-it-works/how-does-a-replay-after-a-cut-link-work.md), the pauses between them are cut to this | 2s at most | Giving the aircraft time to react to each change against a short replay | `GAP_CAP` |
| A control that [the aircraft keeps changing by itself](../decisions/why-does-an-entry-the-aircraft-drives-stop-syncing.md) stops syncing after this | A change in every 3s window for 30s, if another PC's change to it also arrived in that time | Stopping a bad profile entry soon against stopping a good one by mistake | `DRIVEN_EVERY`, `DRIVEN_WINDOWS` |

Recordings of real flights would help tune all three. For the 2 seconds, the thing to look at is how often a pilot flying changes shared controls, such as switches, while the connection is down. That decides how long the replay takes, and nobody has looked yet. Runs of changes to the pilot flying's own controls, such as the engine levers, matter less, since a replay mostly skips to the last of each run.

`HOLD_FOR` is in `src/platform/cockpit-stream/src/lib.rs`, `GAP_CAP` in `order.rs` beside it, and the other two in `src/engines/sync-engine/src/events.rs`.
