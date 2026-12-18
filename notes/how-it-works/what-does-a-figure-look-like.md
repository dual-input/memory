---
title: What does a figure look like?
about: [figures]
date: 2026-11-05
code: [src/features/avatars/figure/figure.json, src/features/avatars/routines/src/solve.rs, src/features/avatars/figure]
---

A figure is a plain person made of balls and sticks, in its pilot's color. It has a round head with a nose, which shows where the pilot looks, a lighter chest, and straight stick arms and legs ending in round hands and feet. [Figures](../../parts/figures.md) show each pilot to the rest of the crew. They're kept simple, and their limbs can take any length, so a hand lands on the very switch its pilot clicked and a foot on the pedal, whatever the cockpit.

## Its parts

| Part | Looks like | Size |
| --- | --- | --- |
| Head | A ball, with a short rounded nose pointing where the pilot looks. No eyes, mouth, or neck | 10cm radius |
| Chest | A ball in a lighter shade of the figure's color, between the hips and the head | 13.4cm radius |
| Hips | A ball, where the figure sits | 16cm radius |
| Arms | Straight sticks from the shoulders to the hands, with no elbow | 1.5cm radius |
| Hands | Balls | 3.8cm radius |
| Legs | A straight thigh to the knee, a knee that curves, and a straight shin to the foot | 1.8cm radius |
| Feet | Balls | 4.5cm radius |

The sizes, and the colors below, are in `src/features/avatars/figure/figure.json`. The model in `src/features/avatars/figure/` is built from that file, and `Figure`, which poses every figure, takes its sizes from the same file, so the two can't disagree.

Each limb is one straight stick that takes the length the pose needs. The sim doesn't play an animation that stretches a stick along its length, which we found in the Baron 58P, and a stick stretched by a skin, as the sim plays GSX's people, took the sim down as it was built in the sim, though whether the skin caused the crash is unknown. Both were on MSFS 2024 on 2026-10-03 (the figures' log, `record/areas/avatars/log.md`, entries of 2026-10-03 on a stick the sim doesn't stretch, on a skinned stick, and on sticks that telescope). With sticks that change length, every arm, thigh, and shin in that test ended at its hand, knee, or foot, parked, at rest, with both hands on the panel, and with both feet on the pedals.

## What moves

A figure moves by 27 joints, which `CHANNELS` in `src/features/avatars/routines/src/solve.rs` lists. Every PC works them out each frame from the pilot's pose ([how each PC draws the figures](how-does-each-pc-draw-the-figures.md)):

- **The head** goes to the pilot's eye and turns left, right, up, and down with their look. It never tilts sideways.
- **The chest** sits a little under halfway from the hips to the head, so it leans as the head moves.
- **Each arm** points from its shoulder straight to its hand, and gets as long as it needs.
- **Each leg** runs from the hip to the knee, and the knee curves until the shin passes through the foot.

Seated, the hips sit on the seat's hip, and the knees and feet go where the profile puts them ([how a profile places the figures](how-does-a-profile-place-the-figures.md)). Hands at rest lie on the thighs. The figure of the pilot flying holds the yoke in front of its seat ([hands](../../parts/figures/hands.md)). On foot, the legs step and the hands swing at the figure's sides ([how a figure moves on foot](how-does-a-figure-move-on-foot.md)). A pilot inside the aircraft but in no seat is only a head and two hands. A figure has no fingers.

## Its color

Each figure wears its pilot's color, one of eight: red, blue, green, yellow, purple, orange, teal, and pink. The color fills the head, hips, limbs, hands, and feet, and a lighter shade of it fills the chest. A figure whose pilot can't be reached turns gray, a ninth color ([what a figure shows when its pilot can't be reached](what-does-a-figure-show-when-its-pilot-cant-be-reached.md)).

A pilot picks their color in Dual Input's settings, under `session.color`, and their head in Dual Input's app wears the same color, so the crew can match each figure to its pilot. A pilot who leaves it on automatic gets the first color that no member picked and that no automatic member with a lower pilot ID already took. Every PC works that out the same way, so all of them agree. Two pilots who pick the same color both wear it, and can sort it out between themselves. A new pick changes the figure at once.

In early tests the colors looked paler in the sim than intended, which our test pilot put down to the sim's HDR. With HDR off, they matched (the figures' log, entry of 2026-10-03 on sticks that telescope).

## Close up and far off

A figure has three levels of detail, and the sim picks one by how big it shows on screen. By the sizes the sim measured, the smoothest holds to about 3.7m from the camera, about the cockpit, a coarser one to about 20m, and the coarsest beyond. That's arithmetic, and nobody has watched the switch since.

The smoothest level is the roundest of three we compared, because pilots sit an arm's length apart, and most flights have no more than two figures. We chose it on 2026-11-05, when it drew 47,104 triangles, and after the legs were tuned the same day it draws 60,160 (the figures' log, entries of 2026-11-05 on the closest level of detail and on the session in the sim). The other two levels are lighter, since every figure in view costs frame time ([why each PC draws every figure itself](../decisions/why-does-each-pc-draw-every-figure-itself.md)).

## What a pilot sees of their own figure

Each PC also draws its own pilot's figure, so a pilot can see where the crew sees them.

- **Its head hides**, since it sits at their camera.
- **Its hands hide too.** We meant them to show faded, but nothing has shown that the sim can draw the figure see-through.
- **Its body and arms show.** So their own arms can cover what's behind them. A click still passes through the figure to the switch behind it, as we saw in the sim in the Baron 58P on 2026-11-05.
- **As a head-only figure, in no seat,** nothing of it shows.
- **On foot, looking down,** the camera cuts into its chest, which shows as a large arch.
- **From outside, such as in a chase view,** it still has no head, since what shows depends on whose figure it is, not on where the camera is.

We want their arms and hands see-through, or the arms hidden too if that can't be done. [The figures' animations go wrong](../items/the-figures-animations-go-wrong.md) has that and the arch.

On foot, a pilot walks around as the sim's own avatar, and their own figure stands on it, so the two overlap unless they dress the avatar in Dual Input's invisible uniform: [How does a pilot hide the sim's own avatar?](how-does-a-pilot-hide-the-sims-own-avatar.md)

## What's next

Eyes are the one change to the model we've named so far. [The figure's model needs work](../items/the-figures-model-needs-work.md) has them, and [better figures](../projects/better-figures.md) is the project they belong to.

## History

- 2026-11-05: The closest level of detail was coarser, at 4,128 triangles, and the legs ended in a shin stretched to the floor, until we tuned the knee's curve and the resting legs.
