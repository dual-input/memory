---
title: How does a following PC draw the aircraft?
about: [flight-model]
date: 2026-12-17
code: [src/features/flight-model/routines/src/follow.rs, src/features/flight-model/routines/src/pose.rs, src/features/flight-model/routines/src/vars.rs, src/sim-package/wasm-module/src/aircraft.rs]
---

It freezes its own aircraft so the sim doesn't fly it. Then, in every frame, it puts the aircraft where the pilot flying's was 400ms earlier, and moves the yoke, pedals, and brakes to match.

This is the work of `Follow`, a routine in Dual Input's module inside the sim, on every PC but the pilot flying's. It works from the samples the pilot flying's PC sends, each a reading of the flying aircraft with the moment it was read, [moved onto this PC's clock](what-does-a-following-pc-do-with-a-sample.md).

## Each frame

1. **It asks for the freeze**, whether or not it has anything to write, so the aircraft stays frozen before the first sample and through a gap. The module holds the aircraft frozen while any routine asks for it, and lets go in the first frame none does. The [freeze](../../parts/sim/freezing.md) is the sim's three freeze events, sent to the aircraft's own object ID each frame until the aircraft reads frozen. With the pilot on foot, [object 0 would be the pilot](../findings/what-gets-an-event-sent-to-object-0.md).
2. **It finds the time to draw**: now, less 400ms. That's the delay FS Copilot's module uses, and the trip between PCs takes up part of it. In earlier tests over friends' internet connections, 0.4% or fewer of samples took longer than that in all but one run, which reached 1.6%.
3. **It draws the aircraft between the two samples around that time**, each value along a straight line, and each angle the shorter way round. Between samples 50ms apart, a straight line strays about 1mm from a standard-rate turn at 150 kt. When no two samples are around that time, it [carries the aircraft on or holds it](what-does-a-following-pc-do-when-the-samples-stop.md).
4. **It writes the position, the attitude, and both kinds of velocity**: latitude, longitude, altitude, pitch, bank, true heading, and the body and rotation velocities. A frozen aircraft keeps working out its own speed from its velocities, so writing only its position left a replayed Baron 58P's airspeed 22 kt off within two minutes. With the velocities written too, it stayed within 3.2 kt (2026-10-03).
5. **It says where it put the aircraft** for routines later in the module's list (below).
6. **It sends five axis events** for the controls (below).

The writes and events reach the sim once every routine's frame has run.

## The controls

`Follow` sends `K:AXIS_AILERONS_SET`, `K:AXIS_ELEVATOR_SET`, and `K:AXIS_RUDDER_SET` with each surface's value negated. On the 58P each surface reads its axis event's value negated, so sending it back negated repeats the pilot flying's input. It sends `K:AXIS_LEFT_BRAKE_SET` and `K:AXIS_RIGHT_BRAKE_SET` with each brake's value less 16,384, which moves the brake's 0 to 32,767 onto the event's range of −16,384 to 16,383.

A seated pilot's events go through the module's own call for key events. With the pilot on foot, they go through SimConnect to the aircraft's own object ID, at the highest priority, so a pilot outside sees the controls move ([since 2026-12-17](../changes/2026-12-17-a-crew-member-on-foot-can-walk.md)).

In the 58P, the three surfaces landed exactly: with the stand-in pilot flying's surfaces at −8,000, 6,000, and −5,000, the 58P's read the same, and the pilot at the sim saw the yoke held over (2026-11-11).

**What they change on a frozen aircraft:** only what the pilot sees, the yoke, the pedals, and the surfaces. The aircraft's position and attitude are frozen and written, so it doesn't fly by its controls or brakes. That follows from how freezing works, and nobody has tested it.

Until a sample places the aircraft, `Follow` sends no events, so the controls stay its own pilot's.

## How the figures find the aircraft

The [figures](../../parts/figures.md), which show the other pilots in the aircraft, are drawn by `Figure`, a routine after `Follow` in the module's list. A routine's reads happen at once, but its writes land only after every routine has run. So a figure that read the aircraft got the pose `Follow` wrote the frame before. On 2026-11-11, a figure on the following PC slid forward and back along the aircraft, and a test with frames of 12ms to 22ms at 130 m/s had it 0.62m to 2.70m ahead.

So `Follow` hands the routine host the pose it writes each frame, and `Figure` seats its figures on that. With no such pose, `Figure` reads the aircraft and leads it by a frame, as before. We chose this over a read that returns the frame's earlier writes, which would change what every read means, and over a general store for notes between routines, which is more than one note needs. In the second session that day, the figure sat still in flight at 90 m/s to 130 m/s.

## How closely it follows

| Where | How far from the pilot flying's path 400ms before |
| --- | --- |
| Bench, 150 kt, 783 frames | within 0.01m |
| 58P on the ground, 116 frames | 0.02m median, 0.03m most |
| 58P on the ground, the path stepped up 5 ft at once | 1.38m most |
| 58P straight, about 130 m/s, 221 frames | 0.40m to 0.59m median, 0.66m most, over two sessions |
| 58P in a 60° turn, banked 25° | within 0.62m; pitch within 0.14°, bank within 1.18° |

The sim measurements are from 2026-11-11, against a stand-in pilot flying. The 0.59m in flight is about 5ms of the clock of the cockpit panel that read the 58P against the stand-in's. It may be the module's clock estimate's shortfall, which nothing has confirmed. The velocities read back exactly as written, where writes from outside the sim had read up to 7.6 ft/s off. The stand-in's velocities were steady, so that doesn't show how the 58P takes a changing one.

The module's update took about 50µs at the median, and 207µs to 335µs at the 99th percentile with `Follow` running. That's over the design's 100µs, and we accepted it on 2026-11-11.

## Known limits

- **The toe brakes read less than the pilot flying's in mid-travel.** The 58P maps the brake event onto its brake along a curve: a sweep read 0 at −16,383, 8,846 at 0, 16,767 at 7,616, and 32,767 at 16,383. From half travel up, it's close to the square of the input: a brake held at 73% reads 51%. Also, the sample reads `A:BRAKE LEFT POSITION` and `A:BRAKE RIGHT POSITION`, which carry the parking brake too. So a pilot flying parked with the parking brake set shows as full toe brakes on the following aircraft. We kept both as they are on 2026-11-11. Brakes on a frozen aircraft change only what its pilot sees, and the curve was read on the 58P alone, so a correction for it could put another aircraft further off. Nobody has tested what a pilot who takes control on the ground starts with, which is the brake the events last left.
- **An aircraft whose own code takes the axis events first may not move its controls.** The A2A [PA-24](../../parts/aircraft/pa-24.md)'s Accu-Sim and the [PMDG 777](../../parts/aircraft/777.md) catch the axis events in their own modules, using [masking](../../parts/sim/simconnect/masking.md), and the 777 acted on a yoke event from only one of SimConnect's two calls ([which key events an aircraft ignores](../findings/which-key-events-does-an-aircraft-ignore-through-simconnect.md)). `Follow`'s events have only been checked on the 58P, which has the sim's own flight controls. In such an aircraft they may need another route, or names from its profile. FS Copilot's module also writes the three surface variables directly, which we'd try if the events don't move them.
- **A G meter on a following aircraft is unchecked.** The sample carries no acceleration. FS Copilot's module also writes `A:VERTICAL SPEED` and `A:G FORCE`. With the velocities written, our replayed 58P's vertical speed was within 9 ft/min on average.

## Where to check

- The tests in `src/features/flight-model/routines/src/tests.rs`, among them `follow_draws_the_aircraft_400ms_behind_the_samples_and_sends_the_controls`.
- The two sessions in the sim, `2026-11-11-stage-16-session-first-run.txt` and `2026-11-11-stage-16-session-second-run.txt` in `experiments/areas/flight-model/results/`.

## History

- 2026-12-17: The axis events always went through the module's own call for key events. With the pilot on foot they reached the pilot, not the aircraft, so a crew member outside saw no control move.
- 2026-11-11: `Figure` read the aircraft and led it by a frame on a following PC too, so a figure slid along the aircraft as frame times changed.
