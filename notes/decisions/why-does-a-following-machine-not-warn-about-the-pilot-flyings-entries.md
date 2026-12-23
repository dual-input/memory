---
title: Why does a following machine not warn about the pilot flying's entries?
about: [sync/engine/writes, sync/engine/who-sends]
date: 2026-11-17
rests_on: [what-happens-to-the-58ps-autopilot-while-it-follows]
code: [src/engines/sync-engine/src/state.rs]
---

Because the warning would report something normal. Some controls, such as the engine levers and the trim, belong to the pilot flying. On another pilot's PC, the aircraft's own autopilot can move the trim away faster than Dual Input brings it back. Nothing is broken, but a warning would come up in every flight on autopilot.

Normally, when Dual Input sets a control and doesn't read the new value back within 1.5 seconds, it tells the pilot "Couldn't sync" with the control's name. [How is a write checked?](../how-it-works/how-is-a-write-checked.md) covers that check.

## Why the autopilot gets in the way

A following PC holds its aircraft in the pose the pilot flying sends. Its own autopilot keeps running, and trims an aircraft it can't move. Dual Input [puts the trim back](why-is-a-following-pilots-change-put-back.md), and the autopilot moves it again. [What happens to the 58P's autopilot while it follows?](../findings/what-happens-to-the-58ps-autopilot-while-it-follows.md) has the measurements.

In the first flight with friends, in a Baron 58P on 2026-11-11, a following PC set the elevator trim to -5.79% and read -16.33% 1.5 seconds later. The pilot was warned. Replaying the recording showed that PC's autopilot had been trimming all along.

We decided to drop the warning on 2026-11-17.

## What it was chosen over

**Warning as for any other control,** as Dual Input did until then. The pilot can't do anything about it, and the trim starts to matter only when they fly. As control passes, their PC [sets these controls to the old pilot's last values](../how-it-works/what-happens-to-the-pilot-flyings-entries-when-control-passes.md), though an engaged autopilot can move the trim away again within a second.

**Sending the trim along with the aircraft's position.** This was put off until a pilot minds that the trim wheel drifts while following.

## What still happens

- **The control is still set,** both for a live change and in a [catch-up](../how-it-works/how-does-a-catch-up-run.md).
- **The reading is still compared.** That's how the engine [knows the new value is its own write](../how-it-works/how-does-the-engine-tell-a-pilots-change-from-its-own-write.md) and not a pilot's change.
- **No other write waits for it.** A toggle normally [waits for earlier writes to be confirmed](../how-it-works/when-does-a-write-wait.md). The trim could otherwise hold up every switch.

## What it costs

A real fault in one of these controls goes unreported on a following PC. If a profile sets the throttle in a way the aircraft ignores, neither the pilot nor the core's log hears of it. A profile's author can see it in [the Sync log](../../parts/profile-extension/sync-log.md), the profile tool's live view of the engine, as `warning skipped`.

Three faults are still reported: a write function that [hits its limit](why-does-a-write-function-at-its-limit-stop-its-entry.md) or doesn't compile, a control that a catch-up must set but that [has never been read](why-does-a-write-wait-for-the-first-reading.md), and a value inside a gauge that can't be read where the profile says it is.

In the code, `How::for_owner` in `src/engines/sync-engine/src/state.rs` turns the warning off. The test is `a_pilot_flying_entry_its_own_systems_move_on_a_following_machine_is_never_flagged`.
