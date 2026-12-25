---
title: What do the 58P's gauges cost the sim?
about: [aircraft/baron-58p, sim/coherent-gt]
date: 2026-11-20
evidence: measured
seen_on: [MSFS 2024 1.9.24.0, bksq-aircraft-baronpro 0.1.1]
code: [experiments/areas/product/p31-tool-cost/pages.mjs]
---

Most of it is the weather radar. Its page ran 49ms of JavaScript in every second, more than the aircraft's other 19 cockpit pages together, which ran 34ms. So if the sim runs slowly in the Black Square Baron 58P, the radar is one of the first things to look at.

Each gauge in the cockpit is a small web page, and the sim runs its JavaScript about 30 or 60 times a second. We counted how long that took on every page for 20 seconds, with the aircraft on a runway and Dual Input in a session:

| Page | JavaScript in a second |
| --- | --- |
| The weather radar, `bksq_wradar1` | 49.3ms |
| The panel of Flow, a separate add-on | 44.0ms |
| The engine monitor, `EDM760_1` | 7.7ms |
| The navigation radio, `KNS81_1` | 5.4ms |
| The aircraft's own tablet | 2.9ms |
| Each of the other 16 gauges | 2.0ms or less |
| Dual Input's banner | 0.0ms |

All the sim's pages together ran 129ms.

## What it doesn't show

- **What it does to the frame rate.** We didn't measure the sim with the radar off.
- **Everything a page does.** It counts the work a page asked the sim to run at a later frame or time, from the moment the count started. A timer that was already running isn't in it, and neither is the drawing.
- **Whether it's always so.** It's one reading, on one PC.

[What does Dual Input cost the sim's frame rate?](what-does-dual-input-cost-the-sims-frame-rate.md) is what the reading was for.

## Evidence

`experiments/areas/product/results/p31-pages-meter-2026-11-20-16-07-42.txt`, page by page.
