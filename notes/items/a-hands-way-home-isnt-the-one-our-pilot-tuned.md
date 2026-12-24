---
title: A hand's way home isn't the one our pilot tuned
about: [figures/hands]
date: 2026-12-24
type: bug
status: new
project: better-figures
code: [src/features/avatars/routines/src/ease.rs, src/features/avatars/core/src/hands.rs, experiments/areas/avatars/p27-a350-figure.mjs]
---

When a figure's hand goes back from a control, it follows a curve. On 2026-10-04 our test pilot tuned that curve by eye in the iniBuilds A350, on a test program's figure. Dual Input has its time and its 6cm, but not its shape:

| | As tuned | In Dual Input |
| --- | --- | --- |
| Which way it sags | Down, and in toward the body | Straight toward the shoulder, so up wherever the hand passes below the shoulder |
| How long a short way takes | Less than 0.3s, by the square root of its length, down to a third | 0.3s |
| How far a short way sags | At most 30% of its length | 6cm |

So a hand going 10cm home took about 0.12s and sagged 3cm as tuned, and takes 0.3s and sags 6cm now (arithmetic). The tuned curve is `startReturn` in `p27-a350-figure.mjs`, and ours is `Way::Home` in `ease.rs`. Nothing we found says the change was meant.

It may be part of why [reaches look janky](reaches-for-the-controls-look-janky.md). If the short way home gets a time of its own, `HOME` in `hands.rs` has to follow it, since the core uses the same 0.3s.

We found it by reading both on 2026-12-24.
