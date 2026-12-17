---
title: An event write that sends nothing eats the next press
about: [sync/engine/events]
date: 2026-12-17
type: bug
status: new
code: [src/engines/sync-engine/src/events.rs]
---

When one pilot presses a button that syncs as an [event](../../parts/sync/engine/events.md), the other pilot's PC repeats the press by running the `write` from the aircraft's profile. That can be a function, and a function may decide to do nothing, for example because the battery is off. If it does, and the second pilot presses the same button within a second, their press isn't sent, and the first cockpit misses it.

We found this by reading the code, and haven't seen it in a flight.

The cause is the [token](../how-it-works/how-does-an-event-entry-sync.md#the-token). The sim normally reports a repeated press as if the pilot had made it, so Dual Input leaves a token that cancels the next report of that event. When the function sends nothing, there's no such report. The token stays for a second, and cancels the pilot's own press instead.

In `src/engines/sync-engine/src/events.rs`, `arrived_firing` leaves the token without checking whether the function wrote anything. [`ignore`](../how-it-works/how-does-ignore-work.md), a similar guard, has got this right since 2026-12-13: a write that sends nothing doesn't start it. That check is `run.sends()`, in `start` in `runs.rs`.
