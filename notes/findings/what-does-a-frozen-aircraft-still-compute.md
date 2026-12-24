---
title: What does a frozen aircraft still compute?
about: [sim/freezing]
date: 2026-10-03
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1]
code: [experiments/areas/flight-model/p01-frozen-baron.mjs, experiments/areas/flight-model/p02-replay.mjs, src/features/flight-model/routines/src/vars.rs]
---

Almost everything except where it is. The three freeze events hold the aircraft's position, altitude, and attitude where they're written, but the sim goes on working out the aircraft's speeds, and the propeller, engines, and gauges follow those speeds. So a PC that follows has to write every velocity each frame along with the pose, and once it does, the following pilot's airspeed and vertical speed read what the pilot flying's do.

Dual Input [freezes the aircraft](../../parts/sim/freezing.md) on every PC but the pilot flying's and [places it](../how-it-works/how-does-a-following-pc-draw-the-aircraft.md) each frame. These are the measurements behind writing the velocities too, taken in a Black Square [Baron 58P](../../parts/aircraft/baron-58p.md) parked on a ramp, with the writes sent from a probe outside the sim once per sim frame.

## What the freeze events hold

`K:FREEZE_LATITUDE_LONGITUDE_SET`, `K:FREEZE_ALTITUDE_SET`, and `K:FREEZE_ATTITUDE_SET`, each sent with 1, turned on all three flags, `A:IS LATITUDE LONGITUDE FREEZE ON`, `A:IS ALTITUDE FREEZE ON`, and `A:IS ATTITUDE FREEZE ON`. The latitude, longitude, altitude, pitch, bank, and true heading that the probe wrote read back exactly, at most 0.01° off, except in the one frame after each time the written value jumped.

Released on the ground once its speeds had died away, the aircraft sat still, with no drop, bounce, or roll.

## What it goes on computing

Frozen and written 5 ft above where it was parked, with only the pose written:

- its forward speed, `A:VELOCITY BODY Z`, climbed from 0 to 68 ft/s in 4 seconds, and `A:GROUND VELOCITY` reached 42.6 kt;
- its left propeller windmilled to over 200 rpm, with the engine off;
- the aircraft itself didn't move, since its position was frozen and written.

Written back onto the ground, still frozen, the speed fell from about 72 ft/s to 6 ft/s over 4 seconds, and `A:PROP RPM:1` swung as low as −76 rpm before settling at 0.

What a frozen aircraft reports about the ground under it is [another note](does-a-frozen-aircraft-know-its-on-the-ground.md).

## What writing every velocity does

A circuit flown in the 58P, 414 seconds and 12,794 frames, was recorded and then replayed into the same aircraft, parked and frozen with both engines running. Each frame wrote the pose, `A:VELOCITY BODY X`, `Y`, and `Z`, `A:ROTATION VELOCITY BODY X`, `Y`, and `Z`, both throttle and propeller levers, and the 58P's own mixture variables, [which set its mixture](what-sets-the-58ps-mixture.md).

The velocities held where they were written:

| Variable | Off from what was written, on average | At most |
| --- | --- | --- |
| `VELOCITY BODY Z` | 0.06 ft/s | 0.97 ft/s, where the recording reached 352 ft/s |
| `VELOCITY BODY X` and `Y` | 0.24 ft/s | 7.6 ft/s, in single frames |
| The rotation velocities | 0.06 to 0.09 rad/s | 2.3 rad/s, in single frames |

The following aircraft's instruments read what the recorded flight's had, compared with and without the velocities. The run without them was stopped after 120 seconds.

| Reading | Velocities written: off on average, at most | Pose and levers only: off on average, at most |
| --- | --- | --- |
| `A:AIRSPEED INDICATED` | 0.9 kt, 3.2 kt | 12 kt, 22 kt |
| `A:VERTICAL SPEED` | 9 ft/min, 146 ft/min | 354 ft/min, 1,307 ft/min |
| `A:PROP RPM` | 7 rpm, 340 rpm during power changes | about the same |
| Manifold pressure, fuel flow | 0.07 inHg and 0.09 gal/h on average | about the same |

So the velocities are what keep the airspeed and vertical speed indicators with the pilot flying's, and the levers are what carry the RPM, manifold pressure, and fuel flow. The 58P's engine temperatures started far apart in both runs and closed only over minutes, which is the 58P's own engine model, in [what the 58P does by itself while it's frozen and moved](what-does-the-58p-do-by-itself-while-its-frozen-and-moved.md).

The pilot watching saw little difference between the two replays out of the window, since the pose was written in both.

## Since then

`Follow`, the routine in Dual Input's module inside the sim that places a following aircraft, writes the pose and all six velocities each frame, as [a sample carries them](../how-it-works/what-does-a-flight-model-sample-carry.md). Written from inside the sim's frame, on 2026-11-11, the 58P's velocities read back exactly as written frame by frame in straight flight, where the probe's writes from outside had the single-frame jumps in the table above. The velocities written there held steady, so that shows no jump in a frame, not how the 58P keeps up with a changing velocity. It keeps writing the last velocities while it [holds the aircraft through a gap](../how-it-works/what-does-a-following-pc-do-when-the-samples-stop.md), for the same reason.

Gauges that a frozen aircraft works out from its motion and that a sample doesn't carry, such as a G meter, haven't been checked.

Two more things were seen at the sim on 2026-10-24, in an aircraft a test program held still in the middle of a taxi. Its turn coordinator went on following the rudder, and ChasePlane, an add-on camera, kept its motion effects. No result file shows either, and we didn't write down which aircraft it was.

FS Copilot, another shared-cockpit add-on whose code we read, freezes and writes the aircraft the same way, but its physics packet leaves out `A:VELOCITY WORLD Y`, `A:VELOCITY BODY X`, and the rotation velocities, so going by this, those would drift on its following PC. Nobody has run it to see.

## Where to check

In `experiments/areas/flight-model/results/`:

- the freeze and the speeds: `p01-frozen-baron-2026-10-03-09-18-08.txt`, the steps "frozen 5 ft high" through "released";
- the replays: `p02-replay-record-2026-10-03-09-45-01.txt`, `p02-replay-replay-2026-10-03-09-52-02.txt`, and `p02-replay-replay-pose-only-2026-10-03-09-59-04.txt`.
