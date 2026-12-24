---
title: A click on the 58P's nose gear brings no hand
about: [figures/aircraft-model]
date: 2026-11-18
type: feature
status: later
code: [src/engines/aircraft-model/src/behavior.rs]
---

On a walkaround of the Black Square Baron 58P, a click on the nose wheel brings no hand, because Dual Input's copy of the aircraft's 3D model has the nose gear stowed. Posing the gear where the sim draws it would fix it, and we put that off on 2026-11-18, since the gear isn't a control, and a click there brings no hand rather than a wrong one.

Dual Input moves the parts of its copy only by running the code in the aircraft's own files ([Why is the model posed only from the aircraft's own code?](../decisions/why-is-the-model-posed-only-from-the-aircrafts-own-code.md)). The 58P moves its gear through the sim's own templates, so the gear stays as the file stores it: the main gear down and the nose gear up. A ray through where the sim draws the nose wheel meets nothing, and under the nose a ray up from the ground met a gear door 0.3m up. We found it by replaying the recording of a session in the sim, in the 58P at a stand, on 2026-11-17, and a click on the nose's skin did bring a hand there (`experiments/areas/avatars/results/2026-11-17-stage-16b-session-on-foot-replay.txt`).

## What it takes

We [read what posing the gear would take](../findings/what-moves-the-58ps-landing-gear.md) on 2026-11-18, in the 58P's files and the sim's SDK. The decision's [Posing the gear, put off](../decisions/why-is-the-model-posed-only-from-the-aircrafts-own-code.md#posing-the-gear-put-off) has the details. In short, two rules in the aircraft model's walk of the templates (`leaf` in `src/engines/aircraft-model/src/behavior.rs`):

- one for a use of a sim template that gives `ANIM_SIMVAR`, the sim variable it plays from;
- a table for the sim's gear and steering templates, which play from `A:GEAR ANIMATION POSITION:<ID>` and `A:GEAR STEER ANGLE:0`.

Today a use that names its animation but gives no `ANIM_CODE` poses nothing, which is all the 58P's gear gives.

Black Square's Bonanza Pro keys its gear with the same templates, and A2A's Comanche copies them into a template of its own, so both would gain from it. Whether the variable carries the strut's compression is unverified, but the nose wheel would land within about 10cm of where the sim draws it either way, inside the tire's 0.36m.
