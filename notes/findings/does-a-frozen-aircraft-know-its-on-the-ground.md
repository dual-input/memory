---
title: Does a frozen aircraft know it's on the ground?
about: [sim/freezing]
date: 2026-11-12
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1, Dual Input 0.1.0]
code: [experiments/areas/flight-model/p01-frozen-baron.mjs]
---

Yes, by the altitude it's written at, not by where it was. Written a few feet above the ground, a frozen aircraft reports itself airborne within a frame, and written below it, on the ground again. And two PCs with the same scenery agreed on the ground's height closely enough that a following aircraft sat on its wheels.

Dual Input [freezes the aircraft](../../parts/sim/freezing.md) on every PC but the pilot flying's and writes it where the pilot flying's is, altitude included. So what a following aircraft reports about the ground, which an aircraft's own systems may read, comes from the pilot flying's altitude against this PC's ground.

## Above and below the ground

In a [Baron 58P](../../parts/aircraft/baron-58p.md) parked on a ramp, frozen by the three freeze events, with its pose written each frame on 2026-10-03:

| Written | `A:SIM ON GROUND` and `A:GEAR IS ON GROUND`, all three gear | `A:PLANE ALT ABOVE GROUND` |
| --- | --- | --- |
| Where it was parked | 1 | 3.29 ft |
| 5 ft higher | 0, within a frame | 8.29 ft |
| 2 ft lower | 1 again | 1.29 ft |

The cowl flaps stayed shut and the chocks stayed out throughout, the two things the probe watched for a reaction. On 2026-11-11, a frozen 58P written under the sea's surface, where a test's stand-in had placed the pilot flying, didn't crash (seen once).

So a following aircraft written even a few feet high tells its systems it's flying. The 58P's own logic reads `A:SIM ON GROUND`, but what each of its systems does with a wrong answer hasn't been looked at.

## On two PCs

In the first flight with friends, on 2026-11-11 and 12, two pilots on two PCs, each running Dual Input 0.1.0, flew one 58P from one airport, with the same scenery installed on both. After preflight, the following pilot saw the 58P on its wheels on the stand, neither above it nor sunk into it.

That was by eye, at one airport, and nobody read either aircraft's height above the ground. With different scenery, the ground's height can differ between the PCs, and a following aircraft would sit high or low by that much. Dual Input's pages for pilots ask everyone to fly with the same scenery for this reason.

## Where to check

In `experiments/areas/flight-model/results/`:

- above and below the ground: `p01-frozen-baron-2026-10-03-09-18-08.txt`, the steps "frozen 5 ft high" and "frozen 2 ft low";
- the flight with friends: `2026-11-11-flight-with-friends-pilot-a-core-log.txt` and `2026-11-11-flight-with-friends-pilot-b-core-log.txt`, the two PCs' logs, which hold the session but not what the pilots saw;
- the sea's surface: `2026-11-11-stage-16-session-first-run.txt`, "A second flight load", which holds the second load and the 58P written 179.9m from the stand-in, but not the sea's surface or what the pilot saw.
