---
title: How does a figure move on foot?
about: [figures]
date: 2026-12-06
code: [src/features/avatars/routines/src/lib.rs, src/features/avatars/routines/src/earth.rs, src/features/avatars/core/src/sim.rs]
---

It stands upright at its pilot's place on the earth and follows them there, its legs stepping by the distance it covers, breaking into a run past 2.6 m/s. A pilot's own figure stands right on them, a frame behind. Its pilot's place comes from the sim's avatar, the character a pilot walks around as once they get out of the aircraft. [Figures](../../parts/figures.md) are Dual Input's simple people that show each pilot to the rest of the crew. [How does each PC draw the figures?](how-does-each-pc-draw-the-figures.md) covers the rest of the drawing.

## When a figure is on foot

The sim says whether the pilot is on foot through `IS AVATAR` on the pilot's own object, which swapped with `IS AIRCRAFT` when the pilot sat down. That was [measured on MSFS 2024 in a Cessna C152 on 2026-10-02](../findings/what-does-the-sim-report-of-the-pilots-avatar.md#is-the-pilot-on-foot). On foot, the pilot's core:

- **lets go of their seat;**
- **reads the avatar**, through SimConnect's `SIMCONNECT_OBJECT_ID_USER_AVATAR`, as `A:PLANE LATITUDE`, `A:PLANE LONGITUDE`, `A:PLANE ALTITUDE` in feet above sea level, `A:PLANE HEADING DEGREES TRUE`, which is the way the body faces, and `A:IS CROUCH`. The core hears them whenever they change, which the sim can report every frame;
- **sends those five in the pose**, once the avatar has first been read, so a pose never puts the pilot at latitude 0 and longitude 0.

The sim doesn't let a pilot get out while the aircraft moves. So a pilot is on foot beside a moving aircraft only when they stayed out while someone else moved it. When the pilot sits back down, the camera puts them in a seat or makes them a head again ([Where does a pilot's figure sit or stand?](where-does-a-pilots-figure-sit-or-stand.md)).

## Why on the earth, not in the aircraft

Everything else about a figure sits in the aircraft's own frame. A figure on foot doesn't, because the PCs draw a moving aircraft in different places. A following PC, any PC but the pilot flying's, draws the aircraft 400ms behind the flying one ([how a following PC draws the aircraft](how-does-a-following-pc-draw-the-aircraft.md)).

Standing in the aircraft's frame, a pilot who stayed out while their crew member took off would have slid along with the aircraft on the flying PC: about 6m at 30 kt ground speed and 25m at 120 kt, rising with it once it climbed. Turned by the aircraft's pitch and bank, the figure also leaned as the aircraft did, even beside a parked aircraft that sits nose-high. We [worked that out from the code and arithmetic](../findings/how-well-does-a-figure-on-foot-keep-to-its-pilot.md#another-pilots-figure) on 2026-12-06, with nothing run in the sim.

While the aircraft is parked, both PCs draw it in the same place, so a figure placed on the earth lands where the aircraft's frame would have put it. A pilot at a wheel's chock shows at that chock on both PCs. Two PCs with the same scenery also [agreed on the ground's elevation](../findings/does-a-frozen-aircraft-know-its-on-the-ground.md).

## Where it stands, each frame

1. **`Figure` turns the pilot's place into the level frame.** That's the aircraft's frame with the aircraft's pitch and bank taken out, so its up is the earth's. The figure stands upright, its hips straight above its feet, however the aircraft sits.
2. **It carries the figure's eased place and facing through the aircraft's motion since the last frame.** The spring that smooths another pilot's steps (below) then chases only those steps. Without this, it would trail a pilot standing still beside an aircraft taking off at 62 m/s by 6.2m, which is arithmetic. A pilot just up from a seat was last placed through the aircraft's frame, and this turns them level too.
3. **It places the figure** through the level frame into the world.

A hand's target still comes in the aircraft's frame, and the figure reaches for it from the level frame.

The bench has a case for this. The pilot flying takes off at 40 m/s while the other pilot stands 6m off the left side, and their figure on the pilot flying's PC has to stay within 5cm of where they stand, upright. What hasn't been checked is how it looks in the sim with a second pilot: a figure at a wheel's chock showing there on both PCs, and a pilot on foot staying put while the other taxis away. That waits for [going over the figures in the sim](../items/go-over-the-figures-in-the-sim.md).

## How it follows its pilot

Another pilot's figure follows its pilot's place on a spring damped just enough not to overshoot. Walking at a steady pace, it runs about 100ms behind the place it's given, which arrives after the network's delay. Its facing turns toward its pilot's on the same ease as the head, most of the way in about a third of a second.

On foot, the head sits ahead of the hips at standing height and looks straight ahead, the way the body faces. It doesn't follow the pilot's camera as a seated figure's does.

| | Height above the feet |
| --- | --- |
| Hips, standing | 0.92m |
| Hips, crouching | 0.55m |
| Head, standing | 1.62m |

## Walking and running

The figure's speed is how fast its hips move over the ground, smoothed over 0.2s. Above 2.6 m/s it runs, changing from its walk over about a quarter of a second. The sim's avatar moved at about 3.9 kt walking and 5.8 kt running, about 2.0 m/s and 3.0 m/s, so 2.6 m/s falls between them. That was measured on MSFS 2024 in the C152 on 2026-10-02.

| | Walking | Running |
| --- | --- | --- |
| A full stride, two steps | 0.7m | 1.5m |
| Each foot lifts | 7cm | 16cm |
| Each hand swings forward and back | 18cm | 32cm |
| The body leans forward | No | 12° |

The legs step by the distance covered, not by time, so the feet don't slide. Each knee bends forward between hip and foot. The steps and the arms' swing grow from nothing at a standstill to full at 0.5 m/s, so a figure standing still has its feet together and its arms at its sides. The sizes are in `walk`, `run`, and `stand` in `src/features/avatars/figure/figure.json`.

We chose on 2026-10-25 that the figure runs with a gait of its own past a speed, rather than walking with a stride and pace that grow with the avatar's speed. We tuned both by eye, off the sim and then in the sim. On 2026-11-05 we accepted walking, running, and crouching with their visual faults, which [the figures' animations go wrong](../items/the-figures-animations-go-wrong.md) is about.

## How far the arm reaches

On foot, when its pilot clicks something, the hand on that side reaches for the spot if it's within 3m of the shoulder. Past that, the arm points toward it, with the hand 0.6m out. The other hand stays at rest, and no hand goes to a yoke.

We set 3m on 2026-10-17. On foot in the Baron 58P, our test pilot stood a median of 1.8m and 2.6m from the spot they clicked in two runs, and up to 5.8m away. That was [measured on MSFS 2024 on 2026-10-03](../findings/how-closely-does-a-click-ray-find-the-control.md#on-the-outside). A control the pilot changes without a click brings the hand too, reached from an eye 1.6m above the feet ([hands](../../parts/figures/hands.md)).

## A pilot's own figure

This pilot's own figure stands on their avatar. `Figure` reads the avatar's place itself each frame, on the same `A:PLANE` variables as an aircraft. It uses no spring, no lead, and no ease on the facing. If the sim doesn't give the avatar's place, the figure goes where the core feeds it, still with no spring.

So it runs one frame behind the avatar, because a write shows a frame after the read. We tried the other ways first, [measured on MSFS 2024 in the Baron 58P at about 30 fps on 2026-11-05](../findings/how-well-does-a-figure-on-foot-keep-to-its-pilot.md#a-pilots-own-figure):

| How the figure got its place | Behind by | Gap while walking, median | Gap, most | At a stop |
| --- | --- | --- | --- | --- |
| From the core, on the spring | 150ms | 31cm | 93cm | Arrived within 3cm in 168ms |
| From the avatar, led by a frame | 0ms | 2cm | 8cm | Took one step too many, then snapped back |
| From the avatar, with no lead | 30ms | 5cm | 9cm | Took its last step and held |

The lead was right while walking, but the avatar stops dead within a frame, with no warning a frame sooner in its place or its speed. So at each of 11 stops, the led figure stepped 5cm to 8cm past it and snapped back. We judged the third way by eye: no flicker, and a lag you notice but can live with.

Like the pilot's own figure in a seat, it hides its head, and its hands are hidden too ([what a figure looks like](what-does-a-figure-look-like.md)). Looking down on foot, the camera cuts into the figure's chest. [The figures' animations go wrong](../items/the-figures-animations-go-wrong.md) has that.

## Known limits

- **A pilot walking alongside a moving aircraft** shows on another PC behind where they are, by 400ms of the aircraft's travel. At 5 kt ground speed that's about 1m. A figure on foot is placed on the earth, but each PC draws the aircraft at a different moment.

## Where to check

The tests in `src/features/avatars/routines/src/tests.rs`: `a_pilots_own_figure_on_foot_stands_on_their_avatar_and_another_trails_on_its_spring`, `a_figure_on_foot_steps_as_it_moves_and_runs_past_a_speed`, `a_figure_on_foot_stays_upright_where_it_stands_on_the_earth_while_the_aircraft_takes_off`, and `a_figure_getting_up_in_an_aircraft_parked_nose_high_rises_from_where_it_sat`. The bench's case is "a pilot on foot stays upright where they stand on the other machine while the pilot flying takes off" in `tools/bench/scenarios/avatars.ts`. `tools/figure-viewer` plays the walk, run, and crouch in a browser through the same code.

## History

- 2026-12-06: A figure on foot stood in the aircraft's frame, turned by its pitch and bank, so on another PC it slid along with a moving aircraft and leaned with it.
- 2026-11-05: A pilot's own figure on foot followed the place the core fed it, on the same spring as the crew's, and trailed them by about 150ms.
