---
title: An aircraft stops restoring its own switches within 12.1s of Ready to fly, on all six we measured
kind: finding
about: [sim/loading]
date: 2026-10-05
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1, fnx-aircraft-320 2.4.0.4720]
code: [experiments/areas/sync/p01-guided-load.mjs, experiments/areas/sync/p01-markers.mjs]
---

| Aircraft | Last switch moved, after Ready to fly |
| --- | --- |
| A2A PA-24 | 1.6s |
| Black Square 58P, four loads | 1.9s to 6.4s |
| PMDG 777-300ER | 2.9s |
| Synaptic A220 | 3.5s |
| iniBuilds A350 | 4.4s |
| Fenix A320 | 12.1s, its battery having moved 5 times since 8.5s |

The only real state that moved after 30s was the Fenix's ground power and its door locks, which flipped 10s to 22s after Ready and back 46s to 54s after it.
Everything else that still moved was cosmetic, such as blink timers and ambient light.

**Count from Ready to fly, not from Fly.**
Ready came 13.5s to 20.3s after Fly, but 67.2s on the A350's second load, and nothing changes behind the loading screen, so a timer from Fly runs out before the aircraft starts.
The sim sends `RTC_END` for each load, so a flight that loads twice sends two, and the last one counts.

**Don't wait for quiet.**
A pause isn't an end: the `L:` names of a cold A2A aircraft stopped appearing at 3,963 of the 5,343 they came to (measured on MSFS 2024, 2026-08-24, in fsc-editor).
