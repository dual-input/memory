---
title: What do many figures cost the frame rate?
about: [figures]
date: 2026-10-05
evidence: measured
seen_on: ["MSFS 2024, version not noted", "A2A PA-24", "iniBuilds A380"]
---

Each figure the pilot can see adds about 0.02ms to every frame standing still, and about 0.03ms with every joint moving. So a crew of 25 costs under 1ms, and a cabin of 180 passengers in plain view about 3.4ms still and 7.2ms moving. At 60 frames a second, a frame has 16.7ms.

A figure is the simple ball-and-stick person Dual Input draws for each pilot. A probe placed up to 1,000 of them near the aircraft, and our module in the sim moved them every frame.

| Figures in view, in the PA-24 | Standing still | Every joint moving |
| --- | --- | --- |
| None | 53.3 fps | |
| 180 | 44.5 fps | 41.1 fps |
| 400 | 37.4 fps | 32.2 fps |
| 1,000 | 28.1 fps | 19.5 fps |

## What makes them cheaper

- **Out of view, they cost almost nothing.** With 1,000 behind the A380 and the pilot looking forward, the frame rate stayed within the noise. So a cabin full of passengers costs little until someone looks back.
- **Hidden isn't out of view.** Looking back at a closed cockpit door, the sim still draws most of what's behind it: about 80% of the full cost.
- **Moving them costs more than placing them.** Nearly half the cost was the sim animating joints that changed. Our own writing of their poses was too small to measure. Figures that move less often, or have fewer joints, would cost less.

A figure cost the same in the A380, which ran at about 21 fps without any, as in the light PA-24.

The figures were an early model with 27 joints. Of today's model, 48 at once were measured on 2026-11-05, and each cost two to three times as much ([how does the sim pick a model's level of detail?](how-does-the-sim-pick-a-models-level-of-detail.md)).

## Evidence

The probe is p28. Its results are `experiments/areas/avatars/results/p28-many-figures-2026-10-05-*` in Dual Input's repository, and [How does the sim pick a model's level of detail?](how-does-the-sim-pick-a-models-level-of-detail.md#where-to-check) says which run is which and has more of what they showed.
