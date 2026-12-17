---
title: What does the 58P's heading bug round to?
about: [aircraft/baron-58p]
date: 2026-11-18
evidence: measured
seen_on: ["MSFS 2024, version not recorded", bksq-aircraft-baronpro 0.1.1]
---

To the nearest 1/16,384th of a turn, which is about 0.022°. The heading bug is the marker that tells the autopilot which way to fly. Set it to 1° in the Black Square Baron 58P, and it reads back 1.0107°.

The difference is at most about 0.011°, too small to matter in flight. It matters to Dual Input, which [checks each write](../how-it-works/how-is-a-write-checked.md) by waiting for the control to read the value it expects.

## What was measured

The bug was set through its preset, `B:INSTRUMENT_Heading_Bug_Set`, the operation Dual Input uses. All on MSFS 2024:

| Set to | Reads back | Date |
| --- | --- | --- |
| 1° | 1.0107° | 2026-11-11 |
| 100° | 99.997559° | 2026-11-18 |
| 253° | 252.993164° | 2026-11-18 |
| 315.5° | 315.505371° | 2026-11-18 |
| 45°, 90°, 180° | Exactly the same | 2026-11-18 |

The values of 2026-11-18 came out the same in both runs that day.

## What it shows

- **It rounds to the nearest step, not up.** Rounding up would have given 100.019531° and 253.015137°. The 1° reading alone couldn't settle this, because it fits both.
- **Round numbers hide it.** 45°, 90°, and 180° are whole numbers of steps, so a test that uses only those finds no rounding.
- **The preset rounds, not the bug.** The sim's own event, `K:HEADING_BUG_SET`, set the same bug to 100° and it read 100.000° (2026-11-17). The sim's SDK shows the preset turning degrees into 16,384ths of a turn.

## What Dual Input does about it

The 58P's profile, the file that says how to sync it, works out the rounded value and passes it to `expect()`. Dual Input then waits for 1.0107° rather than 1°. Without that, it would report a write that worked as failed, and send 1.0107° back to the crew as if the pilot had turned the knob.

This is `heading_bug` in `tools/test-profiles/aircraft/bksq-baronpro.yaml`. Its comment still calls rounding to the nearest step unverified, but the readings of 2026-11-18 settled it.

## What isn't known

Whether other aircraft round the same way. The preset comes from a template that ships with the sim, so others that use it probably do, but only the 58P was tested.

## Where to check

- The readings of 2026-11-18: `experiments/areas/sync/results/2026-11-18-stage-14b-session-in-the-sim.txt`
- The 1° reading, from the first flight with friends: `experiments/areas/sync/results/2026-11-16-flight-with-friends-replayed-writes.txt`
- The sim's own event: `experiments/areas/sync/results/p31-heading-bug-from-a-panel-2026-11-17.txt`
- The sim's template: `Instrument_Subtemplates.xml`, in the MSFS 2024 SDK (read in version 1.8.1)

That 1° reading once hid a real fault: [what made the 58P drift after a handover](what-made-the-58p-drift-after-a-handover.md). More on this aircraft: [Baron 58P](../../parts/aircraft/baron-58p.md).
