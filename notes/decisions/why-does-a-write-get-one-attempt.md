---
title: Why does a write get one attempt?
about: [sync/engine/writes]
date: 2026-10-16
rests_on: [how-soon-does-a-write-show-in-the-cockpit]
---

Because in our tests a second attempt never helped, and it can do harm. A write is Dual Input setting a control in one cockpit to match the other. If the aircraft was going to accept it, it did so the first time.

If the new value isn't read back within [1.5 seconds](why-is-a-write-checked-after-1-5-seconds.md), Dual Input logs it and tells the pilot "Couldn't sync" with the control's name, once for each control until the aircraft is loaded again. It doesn't try again. The next change to that control is written as usual.

## What was measured

On 2026-10-05, we timed writes on 10 loads of six aircraft in MSFS 2024. Every write that landed did so on the first try. The only one that didn't was the Synaptic A220's heading, and three more tries, 500ms apart, didn't help: that aircraft ignores the command.

## What it was chosen over

**Trying again before giving up.** Beyond not helping, a repeat is risky for two kinds of write:

- **A toggle.** Some switches can only be flipped, not set. Suppose a beacon is flipped on but its lamp lights late. A second attempt would see the lamp still dark and flip the beacon off again.
- **A [write function](../how-it-works/how-does-a-write-function-run.md).** This is a script that may press several buttons. Running it again would repeat presses that had already worked.

We chose one attempt on 2026-10-12 as a starting rule, to be changed if testing called for it. It still holds.

## What it costs

A write that fails for a passing reason stays failed. The two cockpits differ on that control until someone moves it again or a [catch-up](../how-it-works/how-does-a-catch-up-run.md) runs.

In the first flight with friends, on 2026-11-11, the logs had 14 writes that didn't read back as wanted. There were more, because only each control's first failure was logged then. Where a cause was found, trying again wouldn't have been the fix:

- a heading bug whose first write worked but read back rounded, 1.0107° for 1°, and which then jammed for the rest of the flight;
- two autopilot switches that undid each other;
- a trim that the [following aircraft's own autopilot](why-does-a-following-machine-not-warn-about-the-pilot-flyings-entries.md) kept moving.

One case points the other way. The cowl flaps failed at the end of preflight, and later writes to them worked. Why is unknown, so a retry might have helped there.

## What isn't a retry

When a pilot moves a control that isn't theirs to move, Dual Input may [put it back](why-is-a-following-pilots-change-put-back.md) many times. Each is a new write answering a new movement.

The test is `a_toggle_over_a_lamp_that_lights_late_flips_once_and_is_flagged`, in `src/engines/sync-engine/tests/engine.rs`. The log line for a failed write says `retries=0`, which is always 0.
