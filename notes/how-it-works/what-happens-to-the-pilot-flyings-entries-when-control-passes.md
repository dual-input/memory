---
title: What happens to the pilot flying's entries when control passes?
about: [sync/engine/who-sends]
date: 2026-11-17
code: [src/engines/sync-engine/src/state.rs]
---

They keep the old pilot's values until the new one moves them. As control passes, the new pilot flying's PC sets each of these controls to the last value it got from the old pilot, wherever its own cockpit reads something else.

An entry is one control listed in the aircraft's profile. Those marked `owner: pilot_flying`, such as the engine levers and the trim, are sent only by the pilot flying's PC. Shared entries, such as most switches, aren't written as control passes.

## What changes on each PC

- **The new pilot flying's PC** writes the old pilot's values once, then starts sending these entries. It no longer puts them back when its pilot moves them. The first time the new pilot moves a real throttle, the lever in the cockpit jumps to where that throttle is.
- **The old pilot's PC** stops sending them. If its pilot moves one, it's now [put back](what-happens-to-a-change-a-pc-may-not-send.md).

If the old pilot moved a lever just as control was taken, that change may be [dropped](what-does-a-change-of-control-drop.md). The value that counts is the last one the new pilot's PC had received, or had sent itself if the old pilot never moved that lever.

## Why the values are written again

While a PC follows, its own aircraft can move these controls. The main case is the autopilot: it trims an aircraft that Dual Input is holding in place, and can do so faster than the trim is put back. Without the write, the new pilot would start with their own autopilot's trim instead of the one the aircraft was flying with. We decided on it on 2026-11-17, after a Baron 58P's trim ran to full nose-down while it followed.

## What isn't written

- A control that can only be toggled. If an earlier toggle hadn't taken effect yet, another would flip it back.
- An entry that is only read, or that has [stopped syncing](when-does-an-entry-stop-syncing.md).
- An entry the PC has no synced value for, or hasn't read yet.

The write isn't checked, so there's no warning if the aircraft ignores it.

## Known limit: an engaged autopilot

The write doesn't hold the trim when the autopilot is on. The following aircraft's autopilot keeps pushing against an aircraft it can't move, and that effort is released at the handover.

- On the Baron 58P, the trim ran away within half a second and the aircraft banked 7° to 8°. It was level and back on heading within about 9 seconds (measured 2026-11-19). In two runs the day before, it banked up to 16° and 24°. [What happens to the 58P's autopilot while it follows?](../findings/what-happens-to-the-58ps-autopilot-while-it-follows.md) has the measurements.
- On the C172, 7 handovers in 32 seconds made each PC's kick larger, and after the 7th the aircraft rolled over and dived into the water. The 8th was the other pilot taking control back in the dive (2026-12-05).

No fix is built. We're waiting to see whether ordinary handovers cause it too. [What made the 58P drift after a handover?](../findings/what-made-the-58p-drift-after-a-handover.md) covers a different fault, in the heading bug.

## In the code

`took_control` in `src/engines/sync-engine/src/state.rs` does the write. The test `a_machine_that_takes_control_writes_what_the_pf_owns_at_the_old_pfs_last_values` shows it.

## History

- 2026-11-17: Nothing was written as control passed, and the new pilot flew with whatever their own autopilot had done to the trim.
