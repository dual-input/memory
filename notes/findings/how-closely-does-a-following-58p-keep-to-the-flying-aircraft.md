---
title: How closely does a following 58P keep to the flying aircraft?
about: [flight-model, aircraft/baron-58p]
date: 2026-11-11
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1]
---

Within centimeters on the ground, and within about 0.7m in flight and through turns, of where the flying aircraft was 400ms before. Its pitch and bank keep within about 1°, its speeds read back exactly as written, and its yoke and control surfaces match the flying pilot's, while its toe brakes read less.

On every PC but the pilot flying's, Dual Input freezes the aircraft and [draws it 400ms behind](../how-it-works/how-does-a-following-pc-draw-the-aircraft.md) the readings the flying PC sends. These figures are from two sessions in the sim on 2026-11-11, in the [Baron 58P](../../parts/aircraft/baron-58p.md). The flying aircraft was a stand-in: a second Dual Input core on our development machine with a pretend sim, whose aircraft moves by its velocities alone, with no ground and no flight model. A script, `tools/sim/flight-model.ts`, moved it and read both aircraft frame by frame, and a pilot at the sim answered what they saw.

## How far from the path

| Where | Frames | Distance from the path 400ms before |
| --- | --- | --- |
| On the ground, rising and sliding forward 23m | 116 | 0.02m at the median and the 99th percentile, 0.03m at most |
| The same, second session | 116 | 0.02m at the median and the 99th percentile, 1.38m at most |
| Straight flight, about 130 m/s | 221 | 0.59m at the median, 0.66m at most |
| The same, second session | 221 | 0.40m at the median, 0.44m at most |
| A flat turn of 58.8° | | 0.60m at most |
| A turn of 60.0°, banked 25° and pitched up 3° | | 0.62m at most |

- **The 1.38m on the ground** came in the frames where the script stepped the stand-in up 5 ft at once.
- **The offset in flight is a steady lag, not a wobble.** In the first session, the 0.59m is about 5ms of the clock of the cockpit panel that read the 58P against the stand-in's, with only 7cm between the least and the most. A likely cause is the small shortfall in [how our module knows the core's time](../how-it-works/how-does-our-module-know-the-cores-time.md), which nothing has confirmed.
- **On the bench**, with two stand-ins and no sim, a following aircraft stayed within 0.01m of the path 400ms before over 783 frames at 150 kt. Two cores on one PC share its clock, and a stand-in hands a write to the module at once, so neither clock's shortfall shows there.

## Attitude, speeds, and controls

- **Pitch and bank.** Through the banked turn, the 58P's bank went from 0.2° to -25.0°, the sim's bank being negative to the right. Frame by frame, its pitch was within 0.14° and its bank within 1.18° of the stand-in's 400ms before, and the pilot saw it bank into the turn and roll out. The first session turned the stand-in by its yaw alone, so pitch and bank were first tested in the second.
- **Speeds.** In straight flight, the 58P's body and rotation velocities read back exactly what the samples carried: 0.00 ft/s and 0.000 rad/s off. Written from outside the sim on 2026-10-03, they'd read up to 7.6 ft/s and 2.3 rad/s off in single frames. The stand-in's velocities were steady here, so this shows no spike, not how the 58P takes a changing velocity.
- **Yoke and surfaces.** With the stand-in's aileron, elevator, and rudder at -8,000, 6,000, and -5,000, the 58P's read the same, its yoke's variables moved, and the pilot saw the yoke held over.
- **Toe brakes.** With the stand-in's brakes at 24,000 and 8,000, out of 32,767, the 58P's read 16,767 and 2,559 in the first session, and 17,807 and 4,524 in the second. The 58P maps the brake event onto its brake along a curve, and the variable both sessions read, `A:BRAKE LEFT POSITION` and its right twin, carries the parking brake too, which was set in the second. We kept both as [known limits](../how-it-works/how-does-a-following-pc-draw-the-aircraft.md#known-limits).

## At a handover in flight

Each following PC draws 400ms behind, so as control passes, the old pilot flying's aircraft drops back about 0.8 seconds of its path, eased over 3 seconds ([why it eases](../decisions/why-does-a-following-aircraft-trail-by-400ms-and-ease-over-3s.md)).

- **In the second session**, the 58P flew 89.1 m/s before the handover, between 64.4 m/s and 103.2 m/s after it, and 89.4 m/s at the end. The largest change between two frames was 26.0 m/s, the step into the ease. The 103.2 m/s isn't explained, and may be one frame's time read late. The pilot found the handover smooth.
- **In the first session**, the pilot said it felt a bit rough, but the script recorded nothing through it.
- **At a simulation rate of 2**, the old pilot flying's aircraft carried on at about the speed it flew: 130.8 m/s before the handover and 123.3 m/s in the first 400ms after it in the first session, and 133.3 m/s and 123.8 m/s in the second. Neither half nor double, so a raised rate does move the aircraft that many times faster than its velocity.

In the first session, the pilot also answered no when asked whether the following aircraft flew smoothly in straight flight, and that a figure on it, which shows the other pilot in the seat, wasn't steady. The figure was sliding along the aircraft, which was fixed before the second session ([how the figures find the aircraft](../how-it-works/how-does-a-following-pc-draw-the-aircraft.md#how-the-figures-find-the-aircraft)). The second session's pilot saw smooth flight and a steady figure.

## A long jump, and a second flight load

- **A jump of 50km north** went through with no stall. The longest gap between two frames of a cockpit panel was 77ms in the first session and 75ms in the second, and the pilot saw no freeze.
- **Through a second flight load**, restarted from the pause menu, `Follow` froze the 58P again and wrote it toward the stand-in's place. The script read it 179.9m from the stand-in in the first session and 201.5m in the second. That's about 1.5 seconds of flight, where the delay accounts for 0.4. The script reads the two aircraft up to 1 second apart, which could be the rest, so whether `Follow` places the 58P late after a second load is unverified. Reading both aircraft frame by frame, as the other cases do, would settle it.
- In the first session, the stand-in's place was by then under the sea, since it has no ground, and the frozen 58P didn't crash there. That was seen once.

## Where to check

- The two sessions: `2026-11-11-stage-16-session-first-run.txt` and `2026-11-11-stage-16-session-second-run.txt` in `experiments/areas/flight-model/results/`. The first file's update times are printed 1,000 times too large, but its distances are right.
- The bench: `node tools/bench.ts flight-model`, whose `budget:` lines carry its figures.
