---
title: What does SimConnect's camera reading give?
about: [sim/camera, sim/simconnect]
date: 2026-11-17
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, Cessna C152 Aerial Advertising, a2a-aircraft-pa24 2.1.3, bksq-aircraft-baronpro 0.1.1, p42-util-chaseplane 2026.39.1.16]
code: [src/sim-package/wasm-module/src/aircraft.rs, src/engines/aircraft-model/src/frame.rs, src/platform/routine-host/src/camera.rs, experiments/areas/avatars/p06-camera.mjs, experiments/areas/avatars/p07-tracker.mjs, experiments/areas/avatars/p20-click-calibrate.mjs]
---

Where the pilot's eye is, which way it looks, and how much it sees: a position, three angles in degrees, and a field of view in radians. Two of the three angles arrive under the wrong name. SimConnect is the sim's interface for outside programs, and its function for this is `SimConnect_CameraGet`.

A program can ask without taking the camera over, and the pilot notices nothing. It works with [the sim's own camera](../../parts/sim/camera.md) and while an add-on camera such as ChasePlane drives it. We asked for each of three kinds of position about every 100ms for 8 seconds, and got 77 answers of each and no errors. Asobo's staff wrote on the developer forum, in thread 17697, that this has worked since version 1.8.8.0, a beta of Sim Update 6 (documented).

Unless a line says otherwise, this was measured on 2026-10-02 in a parked Cessna 152, the sim's Aerial Advertising one.

## The position

The program names a frame of reference with its question, and the position comes back in it:

| Referential | The position is |
| --- | --- |
| `SIMOBJECT` | Meters from the aircraft's reference point: x to the left, y up, z forward |
| `EYEPOINT` | The same axes and meters, from the eyepoint the aircraft's files give |
| `WORLD` | Latitude and longitude in degrees, and altitude above sea level in meters, not feet |

There's a fourth, `SIMOBJECT_DATUM`. In the Baron 58P on 2026-11-17, read inside the sim, it gave the same numbers as `EYEPOINT`.

The axes were found by moving the head and comparing with `WORLD`: each followed its direction with a slope of 1.00. The place is right too. In the A2A PA-24 Comanche on 2026-10-03, `SIMOBJECT` gave the eye within 4mm of where the aircraft's `cameras.cfg` puts it, which is its eyepoint plus the `InitialXyz` of its `Pilot` view.

## The angles

| Field | What it holds | Positive |
| --- | --- | --- |
| `Pitch` | Pitch | Looking down |
| `Bank` | Yaw | Looking right |
| `Heading` | Roll | Not worked out |

In `SIMOBJECT` and `EYEPOINT` the yaw is from the aircraft's nose. In `WORLD` it's the true heading, and the pitch is the angle below the horizon. In the Baron 58P on 2026-10-03, 193 pairs of readings in both referentials agreed on that to within 0.01°.

## The field of view

`fov` is the height of the view, in radians. Its width follows from the shape of the sim's window. In the Comanche on 2026-10-03, clicks on known spots landed within 2mm with `fov` taken as the height, at 41.1° and 19.8° in a 2401×1360 window and at 55.9° in a 5120×1440 one. Taken as the width, they were 12.7° off. [How closely does a click's ray find the control?](how-closely-does-a-click-ray-find-the-control.md) has those clicks.

## With a head tracker

The angles include what a head tracker adds. Whether the position does depends on who drives the camera. With a Tobii eye tracker:

| | The sim's own camera | ChasePlane |
| --- | --- | --- |
| Turning the head | Pitch −80° to 11°, yaw −122° to 59° | Pitch −60° to 31°, yaw −87° to 73° |
| Leaning to the side | Roll up to 20° | Roll under 1° |
| Rising and sinking in the seat | The position didn't move | The position moved up to 0.31m |

## Why not the sim's variables

- **`A:CAMERA GAMEPLAY PITCH YAW`** has the pitch at index 0 and the yaw at 1, each with the opposite sign. It leaves out the head tracker, and stands still while ChasePlane drives the camera.
- **ChasePlane's `L:p42_cp_r_*`** hold its own pitch, yaw, roll, and place, and only follow the view while ChasePlane drives. Its x is positive to the right, and its pitch has the opposite sign to `Pitch`. `L:p42_cp_rendered_camera_valid` stayed at 0 either way.
- **[The pilot's avatar](../../parts/sim/avatar.md)** keeps the aircraft's heading while a seated pilot looks around.

## What Dual Input reads

The same camera, from inside the sim. Dual Input's module there asks `fsCameraGet`, the function modules have for it, every frame, in `SIMOBJECT` and `WORLD`. On 2026-11-17 in the 58P, standing still, it gave the same place as `SimConnect_CameraGet` within 1mm, with the angles in the same mixed-up fields: yaw in `pbh.b` and roll in `pbh.h`. Its `fov` wasn't compared, so Dual Input takes it to be the height as well (unverified).

It reads inside the sim because, on a PC whose aircraft follows another's, the reading from outside lands behind the pilot's eye: [Where does the camera read on a following PC?](where-does-the-camera-read-on-a-following-pc.md)

## Who holds the camera

`SimConnect_CameraGetStatus` tells a program whether something else drives it, but not what. It answered `ACQUIRED_BY_OTHER` while ChasePlane ran, and `NOT_ACQUIRED` with ChasePlane turned off in its own settings (2026-10-02, the p06 and p07 runs below). Dual Input doesn't ask, since the reading works either way.

## Not known

- Which way of leaning gives a positive roll. Dual Input doesn't use the roll.
- [What it gives in VR](../items/the-figures-dont-know-when-a-pilot-is-in-vr.md).

## Where to check

In `experiments/areas/avatars/results/`:

- `p06-camera-2026-10-02-22-02-56.txt`: every source beside each other, with ChasePlane on and off.
- `p07-tracker-2026-10-02-22-16-05.txt`: the axes, and the head tracker.
- `p19-click-hand-2026-10-03-08-13-37.txt` and `p20-click-calibrate-2026-10-03-08-41-26.txt`: the Comanche's eye, and the field of view.
- `p22-exterior-hand-2026-10-03-11-06-55.txt`: the angles in `WORLD`.
- `p30-following-camera-2026-11-17-17-36-34.txt`: `fsCameraGet`. Its readings are in `p30-following-camera-2026-11-17-17-36-34-module.csv`, with `EYEPOINT` and `SIMOBJECT_DATUM` side by side.
