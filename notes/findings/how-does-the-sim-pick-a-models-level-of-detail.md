---
title: How does the sim pick a model's level of detail?
about: [sim/objects, figures]
date: 2026-11-05
evidence: measured
seen_on: [MSFS 2024 1.9.21.0, MSFS 2024 SunRise 12.2.282174.999, Black Square Baron 58P, A2A PA-24, iniBuilds A380]
code: [src/features/avatars/figure/model.ts, tools/lib/figure.ts, experiments/areas/avatars/p29-sim-session]
---

By how big the model is on screen, where its size is a ball around all of its parts, hidden ones included, as they lie before anything moves them. So one long hidden part can make the sim draw a small model in full detail from far away.

A level of detail is a simpler version of a model that the sim draws from farther off, to save time. We looked into it for the [figures](../../parts/figures.md), the simple people Dual Input draws where the other pilots are, which have three.

## The rule

A model's XML file lists its levels, finest first, each with a `minSize` in percent. The sim draws the first level whose `minSize` the model still reaches on screen. This is the figure's list today:

```xml
<LODS>
  <LOD minSize="100" ModelFile="DUALINPUT_FIGURE_PILOT_LOD00.gltf"/>
  <LOD minSize="18" ModelFile="DUALINPUT_FIGURE_PILOT_LOD01.gltf"/>
  <LOD minSize="0" ModelFile="DUALINPUT_FIGURE_PILOT_LOD02.gltf"/>
</LODS>
```

On 2026-11-05 we watched the sim switch, in the parked Baron 58P at the cockpit's default zoom, with Debug LODs in the sim's [Developer Mode](../../parts/sim/dev-mode.md). The two limits were 40 and 12 then:

| Distance from the aircraft's reference point | Size on screen | Level drawn |
| --- | --- | --- |
| A seat away | 375% | Finest |
| 7m | 50.4% | Finest |
| 10m | 35.8% | Middle |
| 20m | 18.2% | Middle |
| 35m | 10.5% | Coarsest |

For this figure, the size comes to about 368 divided by the camera's distance in meters. Another zoom would change that.

## The ball is bigger than what you see

Debug LODs drew the figure's ball around the whole cockpit. Its radius is 2.57m, while the figure you see would fit in one of about 0.7m. The rest is hidden: a figure's arms are [telescopes of fixed pieces](what-can-a-model-of-our-own-do-in-the-sim.md#a-limb-that-changes-length), and the longest, 2.56m, almost never shows.

It matters when you choose a `minSize`. To switch at 20m, the figure needs about 22 by the big ball and about 6 by the small one (arithmetic, with a view 60° high). So read the size off Debug LODs, and don't work it out from what shows.

## What each level saves

We put 48 of Dual Input's own figures in view at each distance, in the same Baron on the same day. Each figure added this much to every frame:

| Level | Triangles | Standing still | Every joint moving |
| --- | --- | --- | --- |
| Finest, 2m to 3m away | 60,160 | 64µs | 105µs |
| Middle, from about 8m | 5,328 | 43µs | 81µs |
| Coarsest, from about 30m | 2,192 | 35µs | 63µs |

So with 11 times fewer triangles, a still figure costs a third less. Much of what's left doesn't depend on the triangles.

## What we chose for the figure

- **The finest level is as round as we could want.** Pilots sit an arm's length apart, and most flights have no more than two figures. We compared balls and sticks drawn with 4,128, 26,880, and 47,104 triangles, and took the last. Later that day we tuned the legs, which made it 60,160.
- **The limits are 100 and 18.** By the readings above, the finest level holds to about 3.7m from the camera and the middle one to about 20m (arithmetic). Nobody has watched the switch since.
- **There's a budget.** `BUDGET` in `tools/lib/figure.ts` allows 62,000, 6,000, and 2,500 triangles, and 80 draw calls each. The last two are within what Asobo allows its own characters, 7,500 and 2,500 (read in the SDK, `LodProcessingPresets/Characters.xmlod`).

[What does a figure look like?](../how-it-works/what-does-a-figure-look-like.md#close-up-and-far-off) has how this looks to a pilot.

## Out of view, it costs almost nothing

The sim skips a figure that's outside the view, whatever its level. [What do many figures cost the frame rate?](what-do-many-figures-cost-the-frame-rate.md) has the main numbers of that test, of 2026-10-05, and this is what it leaves out:

- **How little it is.** This is the time each frame got longer by:

  | Figures | Where | Still | Moving |
  | --- | --- | --- | --- |
  | 800, in the PA-24 | In view | 14.7ms | 26.8ms |
  | | Behind the camera | 1.1ms | 1.8ms |
  | 1,000, in the A380 | In view | 16.3ms | 34.6ms |
  | | Behind the camera | 1.3ms | 1.1ms |
  | | Behind the aircraft's own body, looking back | 13.0ms | 25.1ms |

- **The skipping covers the joints too.** 800 figures with every joint moving cost under 2ms while nobody looked at them.
- **Each one had its own pose.** At 20 and at 180 figures, all stood in poses and colors of their own, so each follows [its own object's variables](what-is-a-z-variable.md).
- **A frame rate cap hides the cost.** With the sim capped at 30 frames a second, 180 moving figures changed nothing.
- **Those figures had a single level,** so these numbers say nothing about what a coarser one saves.

## Where to check

- **The levels:** [the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md), the entries of 2026-11-05 on the session in the sim and on the closest level of detail. The table was read off the sim's screen, and has no run file.
- **What each level costs:** the entry of the same day on a click that took the focus, and `experiments/areas/avatars/results/p29-crowd-2026-11-05-18-27-18.ndjson`, from `crowd.mjs` in `experiments/areas/avatars/p29-sim-session/`. The run from 18:22:52 is invalid.
- **Many figures:** the entry of 2026-10-05, and `p28-many-figures-2026-10-05-*` in the same results folder. `-18-18-00` is the capped one, `-18-32-07` and `-18-35-24` are the PA-24 looking at up to 180 and up to 1,000 of them, `-18-46-28` and `-18-49-45` are the PA-24 looking away and at them, and `-18-57-34`, `-19-04-40`, and `-19-13-17` are the A380.
- **The levels themselves:** `DETAILS` in `src/features/avatars/figure/model.ts`.
