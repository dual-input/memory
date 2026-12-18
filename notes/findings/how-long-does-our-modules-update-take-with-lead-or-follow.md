---
title: How long does our module's update take with Lead or Follow?
about: [flight-model]
date: 2026-11-11
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1]
---

About 50µs a frame at the median. At the 99th percentile it took 91µs to 180µs with `Lead` running, and 207µs to 335µs with `Follow`, over the 100µs the design allowed. We accepted that on 2026-11-11.

Dual Input's module inside the sim runs once each sim frame, and each frame runs every routine that's live, along with the routine host, the part of the module that runs them. On the flying PC, `Lead` [reads the aircraft](../how-it-works/how-does-the-flying-pc-read-its-aircraft.md). On a following PC, `Follow` freezes it and [writes where it belongs](../how-it-works/how-does-a-following-pc-draw-the-aircraft.md). `Figure`, which draws the figures of the other pilots, runs beside them in flight. The design gave the whole update, every routine and the routine host together, under 0.1ms a frame at the 99th percentile, as a starting value to measure.

## The figures

Each is over the last 300 frames of a step, in two sessions in the [Baron 58P](../../parts/aircraft/baron-58p.md) on our development machine, with the release build of the core and a stand-in pilot on a second core.

| Routines running | Session | Median | 99th percentile | Most |
| --- | --- | --- | --- | --- |
| `Lead`, on the ground | first | 41µs | 135µs | 198µs |
| | second | 42µs | 180µs | 200µs |
| `Lead` and `Figure`, in flight | first | 47µs | 112µs | 208µs |
| | second | 47µs | 91µs | 160µs |
| `Follow`, on the ground | first | 54µs | 335µs | 622µs |
| | second | 51µs | 246µs | 483µs |
| `Follow` and `Figure`, in flight | first | 49µs | 313µs | 438µs |
| | second | 49µs | 207µs | 403µs |

- **The median is steady**, at 41µs to 54µs whatever runs.
- **The slow frames come with `Follow`.** Its 99th percentile is about twice `Lead`'s, and its slowest frames reached 622µs. Nobody has looked into why, or into why the slowest were on the ground rather than in flight.
- **The second session was lower at the 99th percentile** in every row but `Lead` on the ground. Two sessions are too few to say why.

## How it was timed

The sim's own WASM Debug window reads 0ms for a standalone module like ours, so a patch to the module times its whole update, every routine and the routine host, with WASI's clock, and the script that ran the sessions, `tools/sim/flight-model.ts`, reports the times. The patch is `experiments/areas/avatars/p29-sim-session/update-timer.patch`, which the figures' sessions in the sim used first.

The first session's report prints the timer's nanoseconds as µs, so each figure in that file is 1,000 times too large: 41400 there is 41.4µs. The table above has them in µs, and the script printed µs from the second session on.

## What we decided

We accepted the update as measured for this stage of the work, over the 100µs: about 50µs at the median, 91µs to 180µs at the 99th percentile with `Lead`, and 207µs to 335µs with `Follow`. Nothing was changed to bring it down. At 60 frames a second a frame lasts about 16.7ms, so 335µs is about 2% of one.

The core's own loop, on the PC outside the sim, was busy 0.57% and 0.53% of its last minute in the two sessions.

## Where to check

`2026-11-11-stage-16-session-first-run.txt` and `2026-11-11-stage-16-session-second-run.txt` in `experiments/areas/flight-model/results/`, in the lines that start "our module's update".
