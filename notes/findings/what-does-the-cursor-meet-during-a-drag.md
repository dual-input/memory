---
title: What does the cursor meet while a pilot drags?
about: [figures/hands, figures/aircraft-model]
date: 2026-10-03
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, a2a-aircraft-pa24 2.1.3, bksq-aircraft-baronpro 0.1.1]
code: [src/features/avatars/core/src/mouse.rs, experiments/areas/avatars/p20-click-calibrate.mjs, experiments/areas/avatars/p22-exterior-hand.mjs, experiments/areas/avatars/p23-cockpit-recast.mjs]
---

In the cockpit, often not the lever being dragged but the floor or the panel behind it, since the sim has moved the lever and our copy of the aircraft's 3D model hasn't. On the aircraft's outside, it's the skin under the cursor, which is right. The cursor itself keeps moving through every drag, so a program can follow it.

We asked because the [hand](../../parts/figures/hands.md) of a pilot's figure, the simple person Dual Input draws for them, should stay on what its pilot drags. There are two ways to follow the cursor:

- **A fresh cast.** At each move, cast a new line from the camera through the cursor into the model, and take what it meets.
- **A glide.** Keep the flat plane of the surface first touched, and take where the line crosses that plane.

[Why does a drag glide inside and follow a fresh cast outside?](../decisions/why-does-a-drag-glide-inside-and-follow-a-fresh-cast-outside.md) is what we chose from this. All of it was measured on 2026-10-03, with the aircraft parked.

## The cursor keeps moving

The sim might have locked or hidden the cursor while a lever is dragged, and it did neither. In A2A's PA-24 Comanche, our test pilot made 26 drags, across the panel, the side wall, the throttle quadrant, the G5 displays, and the copilot's yoke. The cursor moved with the mouse through all of them. On the throttle it ran down and right as the lever came back, then up again, with no jump.

## In a cockpit left as its files store it

In the Comanche, with no part of the model moved to match the sim, this is how far a fresh cast was from the glide:

| Dragged | Median distance in a drag |
| --- | --- |
| Flat panels | 0 to 1.5cm |
| The radios' knobs and glass | 0 to 4.3cm |
| The pilot's yoke | 10cm to 16cm |
| The mixture | 22cm |
| The propeller lever, in two drags | 8cm and 65cm |

On the levers, the fresh cast landed on the floor and the pedals, and the glide stayed at the lever. The yoke stood elsewhere in the sim than in the model. Our test pilot found that the gliding hand felt right.

## In a cockpit posed to match the sim

In Black Square's Baron 58P, our test program moved each part whose animation code it could run from the aircraft's own files, 102 of the cockpit's 499 animations. The mixture levers are among them. The sim's own templates move the throttle and propeller levers, so those stayed put.

| Dragged | Drags | Median distance in a drag | Casts over 5cm behind the glide |
| --- | --- | --- | --- |
| Posed parts: a mixture lever 4 times, a yoke button once | 5 | 0.5cm to 2.5cm | 52 of 268 |
| The throttle, not posed | 2 | 11.6cm and 14.4cm | 36 of 55 |
| Panels, knobs, and other parts, not posed | 8 | 0.3cm to 2.0cm in five, 5.1cm to 7.9cm in three | 55 of 339 |

So posing a lever mostly keeps a fresh cast on it, but not always. In one 8.1s drag of the mixture, 35 of 119 casts went past it, onto its stem and the propeller lever beside it. The write-up in the old log counts only one of the three wider drags in the last row, and the run's report has all three.

## On the outside

On foot at the Baron, our test pilot made 19 drags across the nose, the engine nacelles, the wings, the ailerons, and the flaps. One ball glided and another followed a fresh cast. Here it's the glide that goes wrong, since the skin curves away from the plane:

- **The glide left the skin.** Over 797 casts it was a median 15.5cm off, and 2.1m at the 90th percentile. In one drag over a nacelle the median was 3.9m.
- **The fresh cast stayed on it,** and our test pilot judged it right with "no question".
- **A drag doesn't stay on one part.** The fresh cast was on another part than the one first pressed 537 times, such as the next panel of skin. A cast against the first part alone missed it 529 times, so that can't replace it.

## Not known

- **Why the hand sank into the model in places,** the wing among them. The model doesn't flex the wing as the sim does, which may be why (unverified).
- **Whether a third way is better.** For a part that's posed, the hand could hold the spot it first pressed and move with the part. Nobody has tried it.

## Where to check

In `experiments/areas/avatars/results/`:

- `p20-click-calibrate-2026-10-03-08-47-25.ndjson`: the Comanche's 26 drags. The `.txt` beside it holds only the setup.
- `p20-click-calibrate-2026-10-03-08-58-04.txt`: the radios and the yoke.
- `p23-cockpit-recast-2026-10-03-11-27-34.txt`: the posed cockpit, drag by drag.
- `p22-exterior-hand-2026-10-03-11-18-41.txt`: the outside, drag by drag.

The write-ups are in [the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md), under 2026-10-03.
