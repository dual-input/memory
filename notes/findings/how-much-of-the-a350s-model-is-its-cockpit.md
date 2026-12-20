---
title: How much of the A350's model is its cockpit?
about: [figures/aircraft-model, aircraft/a350]
date: 2026-12-20
evidence: read in files
seen_on: [inibuilds-aircraft-a350 2.0.0]
code: [experiments/areas/avatars/p55-a350-reach.mjs]
---

Very little. The iniBuilds A350 ships more than 4 GB of models, nearly all of it cabin and exterior, at every level of detail. Its cockpit would take about 94 MB in Dual Input at full detail, and about 18 MB if we read a coarser level and only what's near the pilots. The Baron 58P's whole model takes 29 MB today.

Dual Input reads an aircraft's 3D model so that a figure's hand can go to the spot a pilot clicks ([the aircraft model](../../parts/figures/aircraft-model.md)). It doesn't read the A350's yet, since [the cockpit is a separate model the aircraft attaches](../items/the-figures-cant-reach-in-a-modular-aircrafts-cockpit.md), and its size was the worry.

| Level of detail | Triangles | Whole cockpit | Within 1.5m of a pilot's eye |
| --- | --- | --- | --- |
| Finest, 0 | 2,576,081 | 94 MB | 75 MB |
| 1 | 1,224,746 | 45 MB | 36 MB |
| 2 | 629,024 | 23 MB | 18 MB |
| 3 | 301,696 | 11 MB | 8 MB |

So most of the saving comes from a coarser level, and not from leaving out what's far away: 80% of the cockpit is within 1.5m of one of the two pilots, and 98% within 2m. In an aircraft that has its cabin and cockpit in one model, leaving out what's far could save much more, which we haven't measured.

At the 0.23ms a megabyte that [a model's load stalls the core](../how-it-works/what-are-the-figures-known-limits.md#what-they-cost), that's about 22ms for the 94 MB, and 4ms for the 18 MB.

The sizes are worked out from the triangles, at the 36.4 bytes each takes in the Baron's built model. Whether small switches are still there, and in the right place, at a coarser level is unchecked.

The results are in `experiments/areas/avatars/results/p55-a350-reach-2026-12-20-13-54-31.txt`.
