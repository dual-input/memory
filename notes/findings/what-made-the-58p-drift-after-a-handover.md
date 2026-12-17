---
title: What made the 58P drift after a handover?
about: [aircraft/baron-58p, sync/engine/writes]
date: 2026-11-17
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1]
---

Its heading bug was stuck. The bug is the marker that tells the autopilot which way to fly, and on one pilot's PC it stayed at 1° while the aircraft flew about 253°. When that pilot took control, their autopilot turned the aircraft toward 1°.

Dual Input had jammed the bug itself, by setting it through a sim function that [works once and then blocks the control](why-does-fsvarsbvarcall-jam-an-input-event.md). We chose the fix on 2026-11-17, and it worked in the sim on 2026-11-18. The 58P can still bank for a few seconds after a handover, for [a different reason](#what-still-happens).

## What happened

Two friends flew one Black Square Baron 58P from two PCs on the night of 2026-11-11, passing control back and forth 13 times. The pilot watching after one handover saw the aircraft drift sideways.

Both PCs' recordings were replayed on 2026-11-16 with extra logging. They show:

- **The first write to the host's bug landed, and the next 39 didn't.** It went from 0° to 1.01° and stayed there.
- **The other pilot set their own bug to 252°** and flew a steady 253° in heading mode.
- **The host then took control, also in heading mode.** In 11 seconds the aircraft banked up to 53° to the right and turned from 253° to 309°.
- **Handing back didn't help.** The other PC had meanwhile copied the host's 1.01° into its own bug, so the aircraft kept turning.

## What it was not

Three other causes were suspected, and the replays ruled out each as the cause of this turn:

- **The following PC's own autopilot.** It did move the trim, but the trim stayed near the other pilot's.
- **The profile's entries for the autopilot.** Altitude hold and vertical speed mode did undo each other, because [a toggle acted on a reading that was about to change](../decisions/why-do-writes-that-read-the-cockpit-wait-in-the-engine.md).
- **The 1.5-second [check on each write](../how-it-works/how-is-a-write-checked.md).** No write failed because the check was too short.

The replays showed two more faults that didn't cause the turn:

- The following PC's autopilot set [a vertical speed target of its own](what-happens-to-the-58ps-autopilot-while-it-follows.md), which Dual Input sent to the pilot flying.
- The cowl flaps didn't take their first write, as preflight ended. Nobody knows why.

## Why nobody noticed at first

Dual Input logged only the first failed write for each control. For the bug, that was the one that had worked: it wrote 1° and read back 1.0107°, which is [how the bug rounds](what-does-the-58ps-heading-bug-round-to.md). It looked harmless, and the 39 real failures after it left no trace. Now a control's later failures are logged too.

## How the cause was confirmed

| Date | Test in the sim | Result |
| --- | --- | --- |
| 2026-11-17 | Handover with the bug jammed at 45°, flying 225° | Turned 16° and banked 41° within 15 seconds |
| 2026-11-17 | Setting the bug with the old function | One value landed, and nothing moved the bug after it |
| 2026-11-17 | Setting it with [calculator code](../decisions/why-do-events-and-presets-go-as-calculator-code.md), after a fresh load | 8 of 8 values landed |
| 2026-11-18 | Dual Input with the fix | 6 of 6 values landed in each of two runs, and the bug followed the other pilot's to 225° |

The first test isn't clean proof by itself, because the aircraft was also losing height fast.

## What still happens

With the bug fixed, the 58P still banked up to 16° and 24° after the handovers of 2026-11-18. While a PC follows, its autopilot pushes against an aircraft that Dual Input holds in place, and that push is released when its pilot takes control.

In two cleaner runs on 2026-11-19, the aircraft banked 7° to 8° and was level and back on heading within about 9 seconds. This is a known limit with no fix built. [What happens to the 58P's autopilot while it follows?](what-happens-to-the-58ps-autopilot-while-it-follows.md) has more.

The same push may have added to the roll in the first flight. Nobody has separated the two.

## Where to check

- The replays: `experiments/areas/sync/results/2026-11-16-flight-with-friends-replayed-writes.txt`
- The tests of 2026-11-17: `p31-handover-*` and `p32-presets-*` in `experiments/areas/sync/results/`
- The fix in the sim: `experiments/areas/sync/results/2026-11-18-stage-14b-session-in-the-sim.txt`
- The runs of 2026-11-19: `p40-handover-autopilot-2026-11-19-*` in `experiments/areas/flight-model/results/`

## History

- 2026-11-16: Three leads fitted the two logs: the following sim's own autopilot, the 58P profile's entries, and a check that came too early. The replays ruled all three out for the drift.
