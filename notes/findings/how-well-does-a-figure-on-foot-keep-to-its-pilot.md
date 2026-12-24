---
title: How well does a figure on foot keep to its pilot?
about: [figures, sim/avatar]
date: 2026-12-06
evidence: measured
seen_on: [MSFS 2024 1.9.21.0, MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1, asobo_c172sp, asobo_c172sp_g1000]
code: [src/features/avatars/routines/src/lib.rs, src/features/avatars/routines/src/earth.rs, src/features/avatars/core/src/seats.rs, experiments/areas/avatars/p29-sim-session/own-figure-lag.mjs]
---

A pilot's own figure stays about 5cm behind them at a walk, and stops when they stop. Another pilot's figure trails by more, probably at least 0.15 seconds, and we haven't measured that one in the sim. While its pilot stands still, it should stay where they are, even if the aircraft takes off without them.

[Figures](../../parts/figures.md) are the simple people Dual Input draws where the pilots are. Outside the aircraft, a figure follows its pilot's [avatar](../../parts/sim/avatar.md), the sim's own character that a pilot walks around as. [How does a figure move on foot?](../how-it-works/how-does-a-figure-move-on-foot.md) says how it's done today.

## A pilot's own figure

On 2026-11-05, at a stand in the Baron 58P at about 30 frames a second, we read the places of the avatar and the figure at every frame of the sim. The delay is the one that best lines up their two paths. We tried three ways to give the figure its place:

| Where the place came from | Delay | Gap while moving, median | Gap, most | At a stop |
| --- | --- | --- | --- | --- |
| Dual Input's core, smoothed by a spring | 150ms | 31cm | 93cm | Arrived within 3cm after 168ms |
| The avatar itself, aimed a frame ahead | 0ms | 2cm | 8cm | Went a step too far, then snapped back |
| The avatar itself, as it is | 30ms | 5cm | 9cm | Took its last step and held |

Dual Input uses the third. We could see the lag, but no flicker, and accepted it that day.

- **The first row's 93cm is from running.** The pilot reached 6.1 m/s in that run, and kept to a walk of about 2 m/s in the others.
- **Aiming ahead fails at every stop,** because the avatar stops within one frame. At each of 11 stops its step went from 6.7cm to nothing, and the figure went 5cm to 8cm past it. The avatar's speed, `A:GROUND VELOCITY`, falls to 0 in that same frame, so nothing gives the stop away sooner.
- **About 2cm of the gap was probably the aircraft's tilt.** Standing still, the figure was 2cm off whichever way it faced. It leaned with the parked 58P then, whose 1.4° comes to about 2cm at hip height (arithmetic). Since 2026-12-06 a figure on foot stands upright, so if that was the cause, that part is gone, but we haven't measured it again.

## Another pilot's figure

None of this has been measured in the sim with two pilots.

- **Walking:** it still uses the spring from the first row, and its place also has to cross the network. So it should trail by at least that row's 0.15 seconds, about 30cm at a walk.
- **Standing still while the aircraft leaves:** it's placed on the earth and not on the aircraft, so it should stay put. On our test bench, which runs two copies of Dual Input's core with a stand-in for the sim, one pilot took off at 40 m/s. The other pilot's figure stayed upright, within 5cm of its place. Until 2026-12-06 it was placed on the aircraft, and would have slid about 6m at 30 kt and 25m at 120 kt (arithmetic).
- **Walking beside a moving aircraft:** it shows about 1m behind where its pilot is at 5 kt, since each PC draws the aircraft at a different moment (arithmetic).

[Go over the figures in the sim](../items/go-over-the-figures-in-the-sim.md) has what still needs a second pilot.

## When the pilot sits back down

The avatar isn't where a seated pilot is, so a figure still standing on it is in the wrong place. That happened on 2026-12-05, when two pilots flew the sim's Cessna 172 with the G1000:

- **The pilot's own figure stood in front of their camera.** The sim had parked their avatar 1.84m ahead of their eye.
- **The crew member's figure stood 16.4m off the right side** while they sat inside, and moved along as the aircraft taxied. A [freeze](../../parts/sim/freezing.md) meant for the aircraft [had held their avatar there](can-a-program-move-a-pilot-who-is-on-foot.md#holding-them).

Neither PC could tell that its pilot was inside. The sim streams that aircraft, so there was no 3D model to read, and its profile gave no seats. Since 2026-12-06, [a camera in such an aircraft always counts as inside](../how-it-works/what-do-the-figures-do-when-a-pc-cant-read-the-aircrafts-model.md#with-a-profile-that-has-no-seats). We checked that the same day in the C172SP Classic Passengers, also streamed. After a walkaround, our test pilot saw no figure of their own, from the cockpit or from behind the aircraft. What a crew member's PC shows then is still to check.

## Where to check

In `experiments/areas/avatars/results/`:

- `p29-own-figure-lag-2026-11-05-17-10-42.ndjson`: the spring.
- `p29-own-figure-lag-2026-11-05-17-32-10.ndjson` and `-17-38-19.ndjson`: aimed a frame ahead, the second with the avatar's speeds.
- `p29-own-figure-lag-2026-11-05-17-46-58.ndjson`: the avatar's place as it is.
- `2026-12-05-c172-figures-users-pc.txt` and `2026-12-05-c172-figures-crew-members-pc.txt`: the Cessna's flights, replayed from both PCs' recordings, with the log lines that `2026-12-05-c172-figures-probe.patch` added.

The check of 2026-12-06 is by the pilot's word. The bench's case is "a pilot on foot stays upright where they stand on the other machine while the pilot flying takes off", in `tools/bench/scenarios/avatars.ts`.
