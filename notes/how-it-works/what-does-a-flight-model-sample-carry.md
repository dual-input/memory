---
title: What does a flight-model sample carry?
about: [flight-model]
date: 2026-11-11
code: [src/engines/messages/src/flight_model.rs, src/engines/messages/src/flight_model/slots.rs, src/features/flight-model/routines/src/vars.rs, src/features/flight-model/routines/src/pose.rs]
---

A sample is one reading of the flying aircraft: when it was read, and its position, attitude, speeds, control surfaces, and toe brakes. The pilot flying's PC sends about 20 of them a second to the rest of the crew, and each other PC places its own frozen copy of the aircraft along them, as [the flight model](../../parts/flight-model.md) describes. A sample is under 90 bytes.

It's one struct, `Sample`, which goes all the way. The routine `Lead`, in Dual Input's module inside the sim, writes it as its report. The core, Dual Input's main program, sends that same struct to the crew, and the following PC's core hands it to the routine `Follow`, which draws the aircraft.

## What's in it

| Field | The sim's variable | Unit |
| --- | --- | --- |
| `at` | none: the time of the sim frame it was read in | µs on the sender's performance counter |
| `lat`, `lon` | `A:PLANE LATITUDE`, `A:PLANE LONGITUDE` | radians, `f64` |
| `alt` | `A:PLANE ALTITUDE` | feet above sea level, `f64` |
| `pitch`, `bank`, `heading` | `A:PLANE PITCH DEGREES`, `A:PLANE BANK DEGREES`, `A:PLANE HEADING DEGREES TRUE` | radians, `f32`; pitch and bank are negative for nose up and right wing down, as the sim has them |
| `velocity` | `A:VELOCITY BODY X`, `Y`, and `Z` | feet per second, `f32` |
| `rotation` | `A:ROTATION VELOCITY BODY X`, `Y`, and `Z` | radians per second, `f32` |
| `surfaces` | `A:AILERON POSITION`, `A:ELEVATOR POSITION`, `A:RUDDER POSITION` | Position 16k, −16,384 to 16,384, as whole numbers |
| `brakes` | `A:BRAKE LEFT POSITION`, `A:BRAKE RIGHT POSITION` | Position 32k, 0 to 32,767, 0 off |

The struct also has a `pad` field, two empty bytes that fill it out so it can sit in a slot of the sim's shared memory as it is. It's left out when the sample goes between PCs.

How `at` is taken, and why on that clock, is in [How does the flying PC read its aircraft?](how-does-the-flying-pc-read-its-aircraft.md).

## Why each part is there

**The position and attitude** are what the following PC writes into its aircraft. It freezes that aircraft first, so the sim doesn't fly it, then writes where it should be every frame.

**The velocities**, because a frozen aircraft goes on computing its own speed. Freezing stops it moving, not the sim's flight model, so a frozen aircraft written a few feet above the ground "fell": its `A:VELOCITY BODY Z` climbed from 0 to 68 ft/s in 4 seconds, and its propeller windmilled with the engine off. With only the position and attitude written, a replayed Baron 58P's airspeed was 22 kt off within two minutes. With the body and rotation velocities written every frame as well, it stayed within 3.2 kt, and the vertical speed within 9 ft/min on average. So the airspeed and vertical speed gauges on the following PC read what the pilot flying's do. That was measured on 2026-10-03, in `experiments/areas/flight-model/results/`, in the `p01-frozen-baron` and `p02-replay` reports.

**The control surfaces**, so the following pilot sees the yoke, the rudder pedals, and the surfaces move. A frozen aircraft doesn't fly by them, so they change only what the pilot sees. `Follow` sends them back as the sim's axis events, `K:AXIS_AILERONS_SET` and the rest, each one negated. That's because on the 58P each surface variable read the value of its axis event with the sign flipped, so a surface sent back negated repeats the pilot flying's input (measured on 2026-10-01, `experiments/areas/flight-controls/results/p01-mask-2026-10-01-20-28-54.txt`). Sent that way from our module, the surfaces landed exactly: −8,000, 6,000, and −5,000 read back as −8,000, 6,000, and −5,000, and the yoke moved (measured on 2026-11-11, `experiments/areas/flight-model/results/2026-11-11-stage-16-session-first-run.txt`).

The sample reads the surfaces rather than the yoke, since the yoke's own variables show the aircraft's response, not the pilot's input: `A:YOKE X POSITION` read 6/25 of `A:AILERON POSITION` at small movements.

**The toe brakes**, for the same reason: so the pedals move. `Follow` sends each one less 16,384, so the brakes' 0 to 32,767 lands on the event's −16,384 to 16,383. Two known limits come with them, which we left as they are because they change only what the following pilot sees:

- On the 58P, the brake event follows a curve between its ends, so a brake the pilot flying holds at 73% reads 51% on the following aircraft.
- `A:BRAKE LEFT POSITION` and `A:BRAKE RIGHT POSITION` include the parking brake. A pilot flying parked with it set shows full toe brakes on the following aircraft.

**Position as `f64`**, the 8-byte number, because a 4-byte `f32` latitude can only step about 0.4m at a time. Everything else is `f32`, which is plenty for an angle or a speed, and keeps the sample small.

**The size.** In postcard, the format Dual Input sends messages in, a sample is at most 85 bytes, and a test in `flight_model.rs` holds it under 90. At 20 a second that's about 3 KB/s with the network's headers.

## What it leaves out

**Anything about who has control.** It names neither the pilot flying nor the version of the control value. Only the pilot flying's PC sends samples, and the network hands every message to its handler with the pilot ID of the PC that sent it, so the sender is the pilot flying. A following PC drops a sample from anyone else, which includes a new pilot flying's samples until the session's word that control passed arrives, and it takes the next one after that. Leaving it out saves the 16 bytes of a pilot ID in every sample, and keeps control in one place, the session, which the flight model can't change.

**What a frozen aircraft computes from its motion.** FS Copilot, another shared-cockpit add-on whose code we read, also writes `A:VERTICAL SPEED` and `A:G FORCE`. With the velocities written, the vertical speed already reads right, and a G meter on a following PC hasn't been checked.

## When a reading fails

`Lead` sends no sample when the sim can't read the position, attitude, or velocities, since a 0 in place of a latitude would put the following aircraft in the Gulf of Guinea. A control surface it can't read counts as centered, and a brake as off.

## In the code

`Sample` and `Snapshot` are in `src/engines/messages/src/flight_model/slots.rs`, and the channel they travel on, `SAMPLES`, is in `flight_model.rs` beside them. The variables and units are listed in `PLACED` and `CONTROLS` in `src/features/flight-model/routines/src/vars.rs`, and `surface` and `brake` in `pose.rs` round the controls to whole numbers. `send_controls` in `follow.rs` negates the surfaces and takes 16,384 from the brakes.
