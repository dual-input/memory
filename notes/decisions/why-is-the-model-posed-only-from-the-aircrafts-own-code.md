---
title: Why is the model posed only from the aircraft's own code?
about: [figures/aircraft-model]
date: 2026-11-18
rests_on: [how-do-aircraft-mark-and-move-their-yokes-and-sticks, how-closely-does-a-click-ray-find-the-control, what-moves-the-58ps-landing-gear]
code: [src/engines/aircraft-model/src/behavior.rs, src/engines/aircraft-model/src/files.rs, src/engines/msfs-rpn/src/compile.rs]
---

Because the aircraft's own code was enough to keep a hand on the yoke, and running the sim's own template library as well would be a project of its own. So Dual Input poses [the aircraft model](../../parts/figures/aircraft-model.md), its copy of an aircraft's 3D model, by running only the animation and visibility code in the aircraft's own files, with the aircraft's own templates and macros expanded ([How does Dual Input pose an aircraft's model?](../how-it-works/how-does-dual-input-pose-an-aircrafts-model.md)). The sim's templates, which aircraft makers build most of their cockpits from ([model behaviors](../../parts/sim/model-behaviors.md)), stay out, and so does code that keeps its own state from frame to frame. What they move stays where the files store it.

We decided this on 2026-10-03, from test programs in the sim in the Black Square Baron 58P and the A2A Comanche, and on 2026-10-17 added expanding the aircraft's own templates and macros. On 2026-11-18 we put off posing the 58P's gear.

## Why

- **Posing matters.** A part left as its file stores it blocks rays and misplaces hits. The 58P stores its yoke rolled full left and pushed full forward, and with the model unposed, rays hit the two yokes on 21 of 204 presses. In the Comanche, rays toward the throttle quadrant hit the dash behind levers the file stores at one end of their travel ([the 58P's](../findings/how-do-aircraft-mark-and-move-their-yokes-and-sticks.md#what-moves-a-yoke) and [the Comanche's](../findings/how-closely-does-a-click-ray-find-the-control.md#where-it-goes-wrong) both measured in the sim, parked, on 2026-10-03).
- **The aircraft's own code was enough for the yoke.** Posed from the 58P's own code on 3 variables, 1,703 times across its whole travel, the yoke kept a hand on it throughout, and our test pilot saw the hand stay with it ([seen in the sim](../findings/how-do-aircraft-mark-and-move-their-yokes-and-sticks.md#what-moves-a-yoke), parked, on 2026-10-03).
- **The sim's library is large.** Its templates are the sim's own XML, in two sets, one for MSFS 2020's way of building aircraft and one for MSFS 2024's, and expanding them would be a project of its own.

## What stays as the files store it

- **Parts the sim's templates drive.** In the 58P: the throttle and prop levers inside, and the gear, wheels, and nose-wheel steering outside. A use of one of the sim's templates that names its animation but gives no code of the aircraft's poses nothing (`leaf` in `src/engines/aircraft-model/src/behavior.rs`).
- **Code that keeps its own state** from frame to frame in a component's own variables: the 58P's wing flex, its cover flags, and its props.
- **Code that reads what posing has no value for,** such as a time or an input event's value, or that our compiler doesn't take.

Our early test programs, which expanded nothing, found 346 of the 58P cockpit's 499 animations driven by the sim's templates and 44 keeping their own state (read in bksq-aircraft-baronpro 0.1.1 on 2026-10-03, for the run in `experiments/areas/avatars/results/p23-cockpit-recast-2026-10-03-11-27-34.txt`, whose report has the 499 but not the other two counts).

## What it costs

- **Inside, a drag on a lever the sim's templates move glides.** A fresh cast at each move of the cursor falls through a lever the model holds still: on the 58P's throttle, it landed a median 11.6cm and 14.4cm from the hand's spot in two drags ([measured in the sim](../findings/what-does-the-cursor-meet-during-a-drag.md#in-a-cockpit-posed-to-match-the-sim), parked, on 2026-10-03). So inside, a drag slides the hand along the plane of the surface it first met, as [How does Dual Input find the spot a pilot clicked?](../how-it-works/how-does-dual-input-find-the-spot-a-pilot-clicked.md#a-drag) describes.
- **Outside, the 58P's nose gear is missing.** Its file stores the main gear extended and the nose gear stowed, so on a walkaround, a click where the sim draws the nose wheel meets nothing and brings no hand, while a click on the nose's skin brings one there (found by replaying the recording of a session in the sim at a stand on 2026-11-17, `experiments/areas/avatars/results/2026-11-17-stage-16b-session-on-foot-replay.txt`).
- **The hand may sink into the wing.** On foot, our test pilot saw the hand inside the 58P's wing in places. The unposed flex may explain it, unverified ([seen in the sim](../findings/what-does-the-cursor-meet-during-a-drag.md#not-known), parked, on 2026-10-03).

## Posing the gear, put off

What the gear would take is known ([read in bksq-aircraft-baronpro 0.1.1 and the MSFS 2024 SDK 1.8.1](../findings/what-moves-the-58ps-landing-gear.md) on 2026-11-18):

- The 58P keys `Gear_C`, `Gear_L`, and `Gear_R` with the sim's `ASOBO_GEAR_Center_Template`, `ASOBO_GEAR_Left_Template`, and `ASOBO_GEAR_Right_Template`, and its nose wheel's steering with `ASOBO_GEAR_Steering_Template`, each use giving only the animation's name. In the SDK, the gear templates play from `A:GEAR ANIMATION POSITION:<ID>`, in percent out of 100, and the steering one from `(A:GEAR STEER ANGLE:0, degrees) dnor` out of 360.
- The 58P's gear animations run 200 frames: 0 to 100 extend the gear, and 100 to 200 compress the strut. Its file holds the main gear at frame 100 and the nose gear at 0.
- Posed offline at a gear position of 50, the nose tire's lowest point sits 1.145m below the model's origin, and at 75, 1.041m, while the ground beside the nose lay 1.07m below it, so the sim draws the parked struts about three quarters of the way, by inference. Whether the variable carries the strut's compression or reads 100 once the gear is down is unverified, and posing from it would put the nose wheel within about 10cm of where the sim draws it either way, inside the tire's 0.36m.
- Black Square's Bonanza Pro keys its gear with the same templates, and A2A's Comanche copies them into a template of its own.

So it would take two rules in the walk: one for a use that gives `ANIM_SIMVAR`, and a table for the sim's gear and steering templates. We put it off, since the gear isn't a control, and a click there brings no hand rather than a wrong one.

## History

- 2026-10-17: Code holding the aircraft's own template parameters or `@` macros wasn't expanded, so it stayed as the files store it too. Our test programs' own set of words ran 310 of the 58P's 406 animation and visibility codes, and most of the rest stopped there (the aircraft-model research of 2026-10-17, `experiments/areas/avatars/results/2026-10-17-aircraft-model-research.txt`).
