---
title: Why does a write wait for the first reading?
about: [sync/engine/writes, sync/catch-up]
date: 2026-10-18
rests_on: [what-does-subscribing-to-an-input-event-report]
code: [src/engines/sync-engine/src/state.rs]
---

So that Dual Input never flips a switch without knowing which way it's set. Some switches can only be flipped, not set to on or off. If the other pilot's battery is on, Dual Input has to know whether this one is on already, or it could turn it off.

When an aircraft's profile loads, Dual Input starts reading every control the profile lists. The values don't all arrive at once. This matters most for a pilot who joins late: the other cockpit's values can reach their PC before it has read its own gauges.

So a write to a control that hasn't been read yet waits. When the first reading comes, Dual Input compares the two and writes only if they differ. A [write function](../how-it-works/how-does-a-write-function-run.md), a script in the profile that sets the control, runs either way and decides for itself.

We decided this on 2026-10-18.

## What it was chosen over

**Writing anyway.** The earlier design did this for input events, one of the ways a sim exposes its switches. The design review found that the Baron 58P's battery and beacon, which are flipped through input events, could end up the wrong way round after a [catch-up](../how-it-works/how-does-a-catch-up-run.md).

The rule covers every kind of write, though the recorded reason is about toggles.

## When there's no reading to wait for

| Case | What happens |
| --- | --- |
| [Events](../../parts/sync/engine/events.md), which have no value, and [shadow values](../how-it-works/how-does-a-shadow-value-work.md), which Dual Input counts itself | Written without waiting |
| The sim refuses to read the control | The write is dropped |
| No reading comes, during a catch-up | 1.5 seconds after the catch-up starts, Dual Input gives up on the write and tells the pilot "Couldn't sync" |
| No reading comes, for a change made in flight | The write goes on waiting, with no warning |

The limit on catch-ups was added on 2026-11-09. In a test that day, a stand-in for the second pilot's sim had no gauges to read, so six of the Baron's controls were never read. The catch-up never ended, and while one runs, nothing that PC sends goes out. Every test that needed the second pilot to act failed.

## What it costs

- **A control that is never read is never written,** even one that could have been set directly.
- **A reading that comes after a catch-up has given up is too late.** The write is gone, and the control can differ until its next change.

Outside a catch-up, other controls don't wait. Only the write to the unread control does, and a newer value for it replaces the older one. During a catch-up, the crew's later changes wait until all its writes are made or given up on.

## In the code

`write_now` in `src/engines/sync-engine/src/state.rs` keeps the write in `awaiting_reading`, and `unread_catch_up` gives up on it. The tests are `a_write_waits_for_the_entrys_first_reading` and `a_catch_up_write_whose_entry_never_reads_is_made_and_flagged_a_check_later`.

This is separate from a write that [waits for another write](../how-it-works/when-does-a-write-wait.md).

## History

- 2026-10-18: An input event whose first reading hadn't come was written anyway.
