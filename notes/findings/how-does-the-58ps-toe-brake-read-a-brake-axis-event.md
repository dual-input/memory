---
title: How does the 58P's toe brake read a brake axis event?
about: [aircraft/baron-58p, sim/key-events]
date: 2026-11-11
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1]
code: [src/features/flight-model/routines/src/follow.rs, src/features/flight-model/routines/src/vars.rs]
---

Along a curve: the event's two ends land on the toe brake's, released and full, but in between the brake reads less, close to the square of the event's share of its travel from half travel up. And the brake variables Dual Input reads also carry the parking brake. So a following pilot sees the toe brakes lighter than the pilot flying holds them, and full whenever the pilot flying has the parking brake set.

On every PC but the pilot flying's, `Follow`, a routine in Dual Input's module inside the sim, [moves the controls](../how-it-works/how-does-a-following-pc-draw-the-aircraft.md) to match the pilot flying's. For the toe brakes it sends the [key events](../../parts/sim/key-events.md) `K:AXIS_LEFT_BRAKE_SET` and `K:AXIS_RIGHT_BRAKE_SET`, each with the brake's reading less 16,384, which moves the brake's 0 to 32,767 onto the event's −16,384 to 16,383. The reading is `A:BRAKE LEFT POSITION` or `A:BRAKE RIGHT POSITION`, which [a sample carries](../how-it-works/what-does-a-flight-model-sample-carry.md).

## The curve

On 2026-11-11, in a [Baron 58P](../../parts/aircraft/baron-58p.md) on the ground with its parking brake set, a cockpit panel sent each value as both brake events every frame for 0.7 seconds, then read the variables, in Position 32k:

| Event | Its share of the travel | `A:BRAKE LEFT POSITION EX1`, the toe brake | `A:BRAKE LEFT POSITION` and `RIGHT`, with the parking brake set |
| --- | --- | --- | --- |
| −16,383 | 0 | 0 | 2,130 |
| −12,000 | 0.13 | 1,402 | 3,442 |
| −8,384 | 0.24 | 2,559 | 4,523 |
| −4,000 | 0.38 | 5,806 | 7,559 |
| 0 | 0.50 | 8,846, a share of 0.27 | 10,402 |
| 4,000 | 0.62 | 13,006 | 14,291 |
| 7,616 | 0.73 | 16,767, a share of 0.51 | 17,807 |
| 12,000 | 0.87 | 24,525 | 25,061 |
| 16,383 | 1 | 32,767 | 32,767 |

So a brake the pilot flying holds at 73% reads 51% on the following 58P. The SDK's page for MSFS 2020 calls the event's scale non-linear. The pilot's own pedals, read on the 58P on 2026-10-01, sent the left brake event from −16,384, released, to −2,505.

The same curve showed in `Follow`'s own events that day: with a test's stand-in pilot flying holding its brakes at 24,000 and 8,000, the 58P's read 16,767 and 2,559 with its parking brake off, and in a second session, with it set, 17,807 and 4,524.

## What the brake variables carry besides the toe brakes

At rest with the parking brake set, `A:BRAKE LEFT POSITION` and `A:BRAKE RIGHT POSITION` read 32,767, full, while `A:BRAKE LEFT POSITION EX1` read 0. So the plain variables carry the parking brake too, and `EX1` the toe brake alone. While the events above were sent, the plain variables read somewhat more than `EX1` between the ends, as the table shows. With the parking brake off, they read what `EX1` did in the one run that had it off.

`Lead`, the routine on the pilot flying's PC, reads the plain variables. FS Copilot, another shared-cockpit add-on whose code we read, reads `EX1` in its 58P profile and sends it less 16,384, which would leave the parking brake out. Nobody has tried that in Dual Input.

## What the following pilot sees

- **Toe brakes lighter than the pilot flying's in mid-travel**, by the curve above.
- **Full toe brakes while the pilot flying has the parking brake set**, since the reading that crosses is full and the event's end lands on full. The parking brake itself crosses separately, as an entry of the 58P's profile, through state sync, the part of Dual Input that keeps the crew's switches the same.

We kept both as they are on 2026-11-11. A frozen aircraft doesn't move by its brakes, so they change only what the following pilot sees on the pedals. And the curve was read on the 58P alone, so a table that undid it could put another aircraft's brakes further off.

What a pilot who takes control on the ground starts with is untested: their brakes would be where the last events left them.

## Where to check

In `experiments/areas/flight-model/results/`, `2026-11-11-stage-16-session-first-run.txt`, part 2 for the sweep and part 1 for `Follow`'s events, and `2026-11-11-stage-16-session-second-run.txt` for the second session. The pedals' own range is in `experiments/areas/flight-controls/results/p01-mask-2026-10-01-20-28-54.txt`. `send_controls` in `follow.rs` takes the 16,384 off.
