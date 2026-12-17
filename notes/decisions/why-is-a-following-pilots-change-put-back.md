---
title: Why is a following pilot's change put back?
about: [sync/engine/who-sends]
date: 2026-10-13
rests_on: []
code: [src/engines/sync-engine/src/state.rs]
---

So that the cockpit of a pilot who isn't flying keeps matching the aircraft being flown. Some controls, such as the engine levers and the trim, belong to the pilot flying. If another pilot moves one, even by bumping their throttle, only their own aircraft would change, so their PC moves it back at once.

We decided this on 2026-10-11. [What happens to a change a PC may not send?](../how-it-works/what-happens-to-a-change-a-pc-may-not-send.md) has the details.

## What it was chosen over

**Putting nothing back.** FS Copilot, an earlier shared-cockpit program, worked this way. The pilot flying's PC sends a lever only when it moves, so nothing corrected the other cockpit in the meantime. A following pilot's throttle could speed up their own engines, and they stayed that way until the pilot flying next moved theirs.

## Why one rule covers three cases

The design already undid two other changes: anything a pilot moves during their own [catch-up](../how-it-works/how-does-a-catch-up-run.md), and a following pilot's change to the simulation rate. All three are changes the PC may not send, so one rule replaced three. During a catch-up, it also undoes the switches an aircraft moves by itself after loading.

## What it costs

- **The control can flicker.** The hardware still reaches the sim first, and the control is corrected afterwards. Blocking the hardware's input was left out of the first version.
- **Jittery hardware is put back for as long as it jitters.** A dead zone set in the sim should prevent this. The pitch axis sent nothing inside one (measured 2026-10-01), but the throttle, propeller, and mixture axes haven't been measured.
- **It can't hold a control that the aircraft itself keeps moving.** A following aircraft's autopilot can move the trim faster than it's put back. In a C172 flight on 2026-12-05, one PC put the trim back 21,645 times. So a following PC [doesn't warn about these entries](why-does-a-following-machine-not-warn-about-the-pilot-flyings-entries.md), and the old pilot's values are [written again when control passes](../how-it-works/what-happens-to-the-pilot-flyings-entries-when-control-passes.md).

Shared controls, such as switches, flaps, and gear, aren't put back outside a catch-up. Either pilot can move them, and [one rule settles two changes at once](../how-it-works/which-of-two-changes-to-one-entry-wins.md).
