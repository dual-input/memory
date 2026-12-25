---
title: Point at something in the other pilot's cockpit
about: [figures/hands]
date: 2026-10-03
type: feature
status: dropped
code: [src/features/avatars/core/src/lib.rs]
---

One pilot would show another where to look, with a pointer in the 3D cockpit, a highlight on a switch, or a laser pointer on a display. We dropped it for the [figures](../../parts/figures.md), the simple people Dual Input draws in the other pilots' seats. When a pilot clicks a control, their figure [reaches out and touches it](../how-it-works/which-presses-bring-a-figures-hand.md), which shows more than a pointer would.

Today that's only for crews who turn it on. The figures are off by default, since they don't look good enough yet (`avatars.crew-inside` in the code), and [turning them back on](turn-the-figures-back-on.md) comes at the end of the work on them.

Even then, the hand doesn't do all a pointer would:

- **It follows clicks,** so pointing at a switch also presses it. A click on the bare panel beside it brings the hand there too.
- **It needs a cockpit model Dual Input can read,** which an encrypted aircraft from the Marketplace doesn't have.

If crews who fly with the figures still ask how to show each other something, that's the reason to look again.

## History

- 2026-10-03: Dropped for the figures, whose hands show more.
