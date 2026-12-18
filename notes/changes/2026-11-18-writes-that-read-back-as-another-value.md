---
title: Fixes from the first flight with friends
about: [sync/engine/writes, sync/engine/who-sends, sync/state-sync]
for: [pilots]
date: 2026-11-18
commits: [ae09135d, def49b64]
code: [src/engines/sync-engine/src/state.rs]
---

The Baron 58P's heading bug, the marker that tells the autopilot which way to fly, now follows the other pilot's. On our first flight with two real pilots it got stuck on one PC, and the aircraft turned off course when that pilot took control.

[What made the 58P drift after a handover?](../findings/what-made-the-58p-drift-after-a-handover.md) tells how we found the cause. The flight's recordings showed other faults too, and five things changed:

- **The bug no longer jams.** Dual Input sets it through a preset, an operation the aircraft offers on one of its controls. Called with a value, the sim's own function for presets [works once and then blocks the control](../findings/why-does-fsvarsbvarcall-jam-an-input-event.md), so our module inside the sim now calls every preset as [calculator code](../../parts/sim/calculator-code.md), the sim's scripting language.
- **A value the aircraft rounds counts as landed.** Set to 1°, the bug [reads 1.0107°](../findings/what-does-the-58ps-heading-bug-round-to.md), which looked like a failed write. A write function, the script in an aircraft's profile that sets a control, can now return the value the control will read.
- **Every write that never lands is logged.** Only a control's first failure was, which hid 39 failed writes to the heading bug.
- **A PC that follows no longer warns about the pilot flying's controls,** such as the trim. Its own autopilot [keeps moving them](../decisions/why-does-a-following-machine-not-warn-about-the-pilot-flyings-entries.md), so the warning reported something normal. These writes aren't logged as failed either.
- **The pilot who takes control starts from the old pilot's values.** As control passes, their PC [sets the pilot flying's controls](../how-it-works/what-happens-to-the-pilot-flyings-entries-when-control-passes.md) once to the last values it got.

In two test runs in the sim on 2026-11-18, the presets took every value and the heading bug followed. The 58P still banked after each handover, which has [a cause of its own](../findings/what-happens-to-the-58ps-autopilot-while-it-follows.md): its autopilot pushes against an aircraft it can't move while it follows.
