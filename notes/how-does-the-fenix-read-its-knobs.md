---
title: How does the Fenix read its knobs?
kind: finding
about: [aircraft/fenix-a320]
date: 2026-10-05
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, fnx-aircraft-320 2.4.0.4720]
code: [experiments/areas/sync/p02-stepped-writes.mjs]
---

By how far a counter moves, not by its value. Each click of the heading knob adds 1 to a counter, and the Fenix turns the heading by however much the counter changed. A jump of 10 turns it 10°, the same as ten clicks.

The [Fenix A320](../parts/aircraft/fenix-a320.md) is an airliner add-on for Microsoft Flight Simulator. Its systems run in a separate program, `FenixSystem.exe`, which watches these counters.

## What was measured

On 2026-10-05, in MSFS 2024, a test program wrote to the counters of a Fenix at a gate and watched what moved. The FCU, the autopilot panel below the windshield, had power for the heading steps. The clock step came earlier, when the test had switched on only battery 1.

| Written | Result |
| --- | --- |
| Heading counter, `L:E_FCU_HEADING`, +1 | The FCU heading, `L:N_FCU_HEADING`, went from 0 to 1 after 255ms |
| The same counter, +10 in one write | The heading went from 1 to 11 after 203ms |
| Heading push-pull counter, `L:S_FCU_HEADING`, -1 | The heading changed to dashes, as when a pilot pushes the knob |
| The same counter, +1 | Nothing |
| Clock button counter, `L:S_MIP_CLOCK_CHR`, +3 in one write | The counter went up by 3, but nobody watched the clock |

The heading steps were run twice. The first time, the FCU was still powering up and its displays were flashing, so the table gives the second run.

That each click adds 1 comes from the aircraft's files, version 2.4.0.4720.

## What it shows

- **Don't copy the counter between cockpits.** Its value means nothing by itself: it read -63 when the heading was 360. Two PCs' counters will usually differ, and copying one would turn the other heading by the gap between them.
- **Sync the heading instead.** A profile, the file that tells Dual Input how to sync an aircraft, should read the FCU heading and add the difference to the other PC's counter.
- **One write is enough.** The steps don't need spacing out, unlike on the [A350](how-fast-does-the-a350-take-commands.md), which misses commands sent too close together.
- **If the resulting value can't be read,** Dual Input can count the counter's changes as a [shadow value](how-does-a-shadow-value-work.md).

## What isn't known

- Whether +1 on the push-pull counter pulls the knob. It may simply do nothing on the ground.
- Whether the clock takes a jump of 3 as three presses or one.
- Whether the other knobs act on a jump the same way. Only the heading was tested. The altimeter knob also counts up by 1 a click, according to the aircraft's files.

## Where to check

- The second run: `experiments/areas/sync/results/p02-stepped-writes-2026-10-05-19-50-45.txt`
- The clock, from the first run: `p02-stepped-writes-2026-10-05-19-37-47.txt`, in the same folder
- The test: `experiments/areas/sync/p02-stepped-writes.mjs`
