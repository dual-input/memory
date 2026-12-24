---
title: What moves the 58P's landing gear?
about: [aircraft/baron-58p, figures/aircraft-model]
date: 2026-11-18
evidence: read in files
seen_on: [bksq-aircraft-baronpro 0.1.1, MSFS 2024 SDK 1.8.1]
code: [src/engines/aircraft-model/src/behavior.rs, experiments/areas/avatars/lib/animate.mjs]
---

The sim's own code, from the sim variable `A:GEAR ANIMATION POSITION`. The Baron 58P's files only name the animation for each leg, and hand it to templates that come with the sim.

That matters to Dual Input because it reads the aircraft's 3D model, so that a [figure](../../parts/figures.md)'s hand can go where its pilot clicks, and it moves the model's parts [only by code in the aircraft's own files](../decisions/why-is-the-model-posed-only-from-the-aircrafts-own-code.md). For the gear it finds none. So its copy of the 58P has the nose gear up even at a stand, and [a click on the nose wheel brings no hand](../items/a-click-on-the-58ps-nose-gear-brings-no-hand.md).

## Which template moves what

`BaronProfessional_Base_EXT.xml` gives each template nothing but `ANIM_NAME`, the animation to play. The rest is in the SDK's `ModelBehaviorDefs\Asobo\Exterior.xml`:

| Part | Template | Plays from | Out of |
| --- | --- | --- | --- |
| Nose gear, `Gear_C` | `ASOBO_GEAR_Center_Template` | `A:GEAR ANIMATION POSITION:<ID>`, in percent | 100 |
| Left main gear, `Gear_L` | `ASOBO_GEAR_Left_Template` | the same | 100 |
| Right main gear, `Gear_R` | `ASOBO_GEAR_Right_Template` | the same | 100 |
| Nose wheel's steering | `ASOBO_GEAR_Steering_Template` | `(A:GEAR STEER ANGLE:0, degrees) dnor` | 360 |

The three gear templates pass the variable on to another of the sim's, `ASOBO_GT_Anim_Sim`.

## One animation, two movements

Each leg's animation is 200 frames long. The first half lowers the gear, and the second presses the strut together, as the aircraft's weight does:

| Position | Frame | The leg |
| --- | --- | --- |
| 0% | 0 | Up |
| 50% | 100 | Down, with the strut at its longest |
| 100% | 200 | Down, with the strut fully pressed in |

The model file stores the main gear at frame 100 and the nose gear at frame 0. That's where they stay in Dual Input's copy.

## Where it stands when parked

We played the nose gear's animation outside the sim and measured how far below the model's origin the tire reaches:

| | Below the origin |
| --- | --- |
| Nose tire at 50% | 1.145m |
| Nose tire at 75% | 1.041m |
| The ground beside the nose, in a recording of a parked 58P | 1.07m |

So the sim seems to draw the parked nose strut about three quarters of the way through the animation. That's worked out, and not read from the sim. The main tires fit it: as the file stores them, with their struts at full length, they reach 1.18m, about 11cm into the ground.

## Not known

What `A:GEAR ANIMATION POSITION` reads in the sim. It may carry the strut too, at about 50 in the air and 75 parked, or it may read 100 as soon as the gear is down. Either way, posing the nose wheel from it would land within about 10cm of where the sim draws it, inside the tire's 0.36m.

## Other aircraft

Black Square's Bonanza Pro uses the same templates. A2A's Comanche copies them into one of its own, which passes the same variable to `ASOBO_GT_Anim_Sim`. So [the two rules it would take](../decisions/why-is-the-model-posed-only-from-the-aircrafts-own-code.md#posing-the-gear-put-off) to pose the 58P's gear would help all three.

## Where to check

- The files named above, in the 58P's package and the SDK.
- `lib/animate.mjs` in `experiments/areas/avatars/`, which played the animation. The scripts that ran it weren't kept.
- `experiments/areas/avatars/results/2026-11-17-stage-16b-session-on-foot-replay.txt`: the ground, the main tires, and the closed nose gear doors, from a recording made on MSFS 2024 12.2.282174.999.
