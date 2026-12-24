---
title: How do aircraft mark and move their yokes and sticks?
about: [figures/hands, sim/model-behaviors]
date: 2026-10-04
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, MSFS 2024 1.9.21.0, bksq-aircraft-baronpro 0.1.1, bksq-aircraft-bonanzapro 0.1.1, a2a-aircraft-pa24 2.1.3, a2a-aircraft-aerostar600 1.0.6, inibuilds-aircraft-l1011 1.0.8, inibuilds-aircraft-a350 1.2.6, synaptic-aircraft-a220 1.0.10, fnx-aircraft-320 2.4.0.4720, pmdg-aircraft-77w 2.4.143]
code: [src/engines/aircraft-model/src/yokes.rs, experiments/areas/avatars/tools/grips.mjs, experiments/areas/avatars/tools/stick.mjs, experiments/areas/avatars/tools/yoke.mjs]
---

Four of the six aircraft with yokes that we read mark where each hand goes, with points named alike in all four. Of the three with sidesticks, one marks a single point. Every yoke and stick we looked into is moved by two animations, one for each direction, so a point fixed on its grip moves with it. What drives those animations differs from aircraft to aircraft.

We asked because the [figures](../../parts/figures.md), the simple people Dual Input draws where the other pilots are, should hold the yoke with a hand that stays on it. [How does a figure's hand hold the yoke?](../how-it-works/how-does-a-figures-hand-hold-the-yoke.md) is what we built.

Most of this was read in the aircraft's files on 2026-10-03 and 2026-10-04. What was seen in the sim says so.

## Which aircraft mark the grips

The marks are empty points in the cockpit's 3D model, hanging from the yoke, so they move with it. Some aircraft also name the yoke and its two animations in `aircraft.cfg`, in a section called `[VR]`.

| Aircraft | Controls | Points for the hands | `[VR]` section |
| --- | --- | --- | --- |
| Black Square Baron and Bonanza, A2A PA-24 Comanche | Yokes | `HANDLING_Yoke_1_Hand_Left` and `_Right`, and `_Wheel_Center`, on the pilot's yoke | Names the yoke and its animations |
| iniBuilds L-1011 | Yokes | `HANDLING_Yoke_1_Hand_Left` and `_Right`, and the same with `_2_` on the second yoke | Names `CPT_JOY_HANDLE`, which none of its models has. It's the A350's stick |
| PMDG 777-300ER, A2A Aerostar 600 | Yokes | None | None |
| Fenix A320 | Sidesticks | `HANDLING_Yoke_1_Hand`, on the captain's stick only | None |
| iniBuilds A350 | Sidesticks | None | There, with every key empty |
| Synaptic A220 | Sidesticks | None | None |

We couldn't read the iniBuilds A380 1.0.0 or the FSReborn Phenom 300E 1.0.24, whose files come encrypted from the Marketplace. The package of Fenix's A319 and A321 has no such points in its 28 models.

We don't know what reads the points. The SDK's page on [aircraft.cfg](https://docs.flightsimulator.com/msfs2024/retail/content-configuration/cfg-files/aircraft.cfg/) doesn't mention them, and our guess is the sim's hands in VR (unverified).

## Where the points sit

With the yoke centered, the two points are level, either side of the wheel's center:

| Aircraft | Apart | Level within | Fore and aft travel | Roll |
| --- | --- | --- | --- | --- |
| Baron | 25.6cm | 0.0cm | 14.7cm | −85° to 85° |
| Comanche | 23.0cm | 0.3cm | 28.1cm | −69° to 74° |

- **They sit inside the yoke's horns, not on them.** In the Baron 58P, a line from the pilot's eye meets the horn 1.7cm before each point. The Fenix's point sits inside the stick's grip too, 2.1cm from its middle.
- **The Baron's copilot has none.** That yoke repeats the pilot's parts, as `YokePitch_R`, `YokeRoll_R`, and `Yoke_R`, but `Yoke_R` is turned 180°. Points copied from the pilot's yoke miss it when they're placed from `Yoke_R`. Placed from `YokeRoll_R`, they sit 1.7cm behind the horn, as the pilot's do.
- **Animation names differ in upper and lower case** between the Baron's `aircraft.cfg` and its model, so compare them without it.

## What moves a yoke

The code in each aircraft's [behavior files](../../parts/sim/model-behaviors.md) turns a variable into a frame, from 0 to 100, with 50 in the middle:

| Aircraft | Side to side | Fore and aft | To a frame |
| --- | --- | --- | --- |
| Baron 58P | `A:YOKE X POSITION WITH AP LINEAR` | `A:YOKE Y POSITION WITH AP` | Halved, plus 50 |
| Comanche | `L:YokeBank_Anim` | `L:YokePitch_Anim` | Negated, halved, plus 50 |

The Baron reads its variables in percent. While its control lock is on, its code holds them within 1% of center.

**A frame is a share of the animation's own length.** The SDK documents it so. Counting frames at one fixed rate would put one of these two yokes off center, since the Baron's animation is stored at 24 a second and the Comanche's at 30. In the sim it's only been checked by eye, twice in the 58P: on 2026-10-03, as below, and on 2026-11-05, on MSFS 2024 1.9.21.0, when a figure's hand stayed on the yoke through its full travel.

**In the sim, the point held.** On 2026-10-03, in the parked 58P, a test program ran the aircraft's own code 1,703 times while our test pilot moved the yoke through its whole travel. A ball standing in for the hand stayed with the yoke, and its one fault was that it sat inside it.

**A yoke left as the file stores it gets in the way.** The Baron's is stored rolled full left and pushed full forward. In a run that didn't pose it, 21 of 204 presses met one of the two yokes.

## What moves a sidestick

| Aircraft | The grip | Its size | Its top moves side to side | Fore and aft | Driven by |
| --- | --- | --- | --- | --- | --- |
| A220 | `CPT_STICK_HANDLE`, `FO_STICK_HANDLE` | 10 × 19 × 11cm | 4.2cm each way | 6.3cm and 5.3cm | `L:A22X L Sidestick X` and `Y`, and the same with `R` for the first officer's |
| Fenix A320 | `Misc_Sidestick_Pitch_Captain_3`, `Misc_Sidestick_Pitch_FO_3` | 10 × 15 × 16cm | 3.9cm each way | 3.9cm each way | For the captain's, `L:N_FC_SIDESTICK_CAPT_BANK` and `_PITCH`, from −1000 to 1000 |
| A350 | `CPT_JOY_HANDLE`, `FO_JOY_HANDLE` | 8 × 14 × 14cm | 8.8cm and 5.3cm | 7.2cm each way | Compiled code, which our tools don't read yet |

The distances are from the middle frame. The A220's code centers its stick there. We haven't read the code of the other two, and the A350's uneven 8.8cm and 5.3cm suggest that its center is elsewhere (unverified).

**Nothing moved the A220's right stick.** On 2026-10-04 our test pilot sat in the left seat of the parked A220 while a figure held the first officer's stick. The captain's two variables moved, and the first officer's read 0 for the whole run. So a hand on that stick stays still, whatever is flown from the left. Whether anything else can move it, nobody has tried.

## Where to check

In `experiments/areas/avatars/results/`:

- `grips-2026-10-04.txt`: every aircraft's points and `[VR]` section.
- `stick-2026-10-04.txt`: the sidesticks, posed.
- `p20-click-calibrate-2026-10-03-09-31-46.txt`: the presses on the yokes left as stored.
- `p21-yoke-hands-2026-10-03-10-17-37.txt`: the yoke through its travel, and `p21-yoke-hands-2026-10-03-10-25-24.txt`, the 1.7cm.
- `p25-figure-hands-2026-10-03-15-04-36.txt`: the copilot's yoke.
- `p26-a220-figure-2026-10-04-15-02-35.txt`: the A220's stick variables.

`experiments/areas/avatars/tools/yoke.mjs` prints where the points sit across the yoke's travel. Its output wasn't saved, and the numbers are in [the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md), under 2026-10-03.
