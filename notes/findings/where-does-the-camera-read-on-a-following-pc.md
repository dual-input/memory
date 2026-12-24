---
title: Where does the camera read on a following PC?
about: [sim/camera, sim/freezing]
date: 2026-11-17
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1, p42-util-chaseplane 2026.39.1.16]
code: [src/platform/routine-host/src/camera.rs, src/platform/routine-host/src/lib.rs, src/sim-package/wasm-module/src/aircraft.rs, tools/sim/camera.ts, experiments/areas/avatars/p30-following-camera]
---

Read by a program outside the sim, it lands behind the pilot's eye by as far as the aircraft travels in one frame, which is nearly 3m at 85 m/s and 30 frames a second. Read inside the sim, before the aircraft is moved for that frame, it lands at the eye, and that's where Dual Input reads it.

A following PC is one whose aircraft copies the aircraft of the pilot flying. Dual Input [freezes](../../parts/sim/freezing.md) it there, so the sim doesn't fly it, and `Follow`, a routine in Dual Input's module inside the sim, writes its place every frame. Any program that moves an aircraft this way and reads [the camera](../../parts/sim/camera.md) in the aircraft's frame can expect the same.

Only the reading is off. The pilot's own view stays where it belongs.

## How it showed

On the first flight with friends, on 2026-11-11 in the Baron 58P, the pilot flying saw the other pilot as a head and a hand floating in the rear cabin, though they sat in a pilot's seat. Dual Input then read the camera from outside, with [`SimConnect_CameraGet`](what-does-simconnects-camera-reading-give.md). On the PC of whoever followed, it put the eye about 0.8m to 3.1m too far back in flight, at the median of each 30 seconds. While the aircraft stood still, and for whoever was flying, it was right.

## It's one frame of travel

The recordings of that flight give 66,311 readings on one following PC. The median shift was 0.98 of the distance the aircraft covered in that frame. It holds in every direction: 0.95 going up or down, and 0.99 sideways. So the shift grows with speed, and with how long a frame takes:

| Speed | PC at about 75 frames a second | PC at 30 |
| --- | --- | --- |
| 70 to 80 m/s | 0.97m | 2.60m |
| 80 to 90 m/s | 1.07m | 2.81m |
| 90 to 100 m/s | 1.24m | 3.09m |

## Where it reads right

On 2026-11-17 a test moved a parked 58P along made-up paths at 30 frames a second, with the pilot's hands off, and read the camera every way there is. The median distance from the eye, along the aircraft:

| Reading | At 40 m/s | At 85 m/s | At 130 m/s |
| --- | --- | --- | --- |
| One frame of travel, to compare | 1.33m | 2.83m | 4.33m |
| From outside, in the aircraft's frame | 1.33m behind | 2.82m behind | 4.31m behind |
| From outside, in the world's frame, turned into the aircraft's with the aircraft's last known place | 0.00m | 0.01m | 0.02m |
| Inside the module, before `Follow` writes | 0.00m | 0.01m | 0.02m |
| Inside the module, after `Follow` writes | 1.33m behind | 2.82m behind | 4.31m behind |

It made no difference which of the aircraft's frames we asked for: `SIMOBJECT`, `EYEPOINT`, and `SIMOBJECT_DATUM` were shifted alike. Climbing straight up at 91 m/s, the shifted readings sat 2.98m below the eye, and the module's early ones within 6cm.

**Why.** The sim had placed the camera by where the aircraft was before `Follow`'s write. The write then moves the aircraft one frame ahead, and a reading made after it measures the old camera from the new aircraft.

**With ChasePlane off,** the shift was the same, one frame of travel. ChasePlane is an add-on camera, and it drove the camera in the rest of the test.

## Why not correct it from outside

- **Adding the shift back,** as speed times frame time, left between −0.13m and 0.21m on one PC of the first flight, and between −0.16m and 0.73m on the other, for the middle 80% of readings. The other PC's sim reported 30 frames a second at every reading.
- **Reading in the world's frame** and turning it with the aircraft's last known place was within 2cm in level flight. But it's right only while the two messages arrive in the order they did, which nothing documents, and one reading of 304 in the climb was 0.74m off.

## What Dual Input does

The routine `Camera` in its module reads the camera each frame before any routine's writes go out, and reports it to the core, Dual Input's main program. The figures, which show the pilots to each other, take the eye from there.

In a session on 2026-11-17 in the 58P, the eye was within 1.7cm at 85 m/s and 3.0cm at 130 m/s while following, and within 0.8cm after taking control.

The module's update got longer with `Camera` in it. In flight, its median was 65µs while following and 58µs while flying, against 49µs and 47µs before. 99 of 100 updates took under 293µs while following, within the 207µs to 313µs from before, and under 335µs while flying, up from 91µs to 112µs. We accepted that on 2026-11-17. [How long does our module's update take with Lead or Follow?](how-long-does-our-modules-update-take-with-lead-or-follow.md) has the times without it.

## Not known

In a turn, the readings that aren't shifted still spread by up to 0.43m, inside the module and outside alike, so the camera itself moved. ChasePlane's own movement of the head is the likely reason (unverified), since no turn was flown without it.

## Where to check

In `experiments/areas/avatars/results/`:

- `2026-11-12-camera-read-on-a-following-machine.txt`: the first flight's readings.
- `2026-11-17-camera-shift-against-speed-and-frame-rate.txt`: the shift by speed and frame time.
- `p30-following-camera-2026-11-17-17-36-34.txt`: the test, and `p30-following-camera-2026-11-17-17-36-34-module.csv`, its readings inside the module.
- `2026-11-17-stage-16b-session-first-run.txt`, `2026-11-17-stage-16b-session-on-foot-retry.txt`, and `2026-11-17-stage-16b-session-on-foot-replay.txt`: the session with `Camera`, run by `tools/sim/camera.ts`.
