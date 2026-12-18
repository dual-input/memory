---
title: Why does the nearest eye take a seat?
about: [figures]
date: 2026-10-17
rests_on: []
code: [src/features/avatars/core/src/seats.rs]
---

Because it lets a profile give a seat as large a radius as it likes with nothing to check. Where two seats' radii overlap, the camera takes the seat whose eye is nearer, so the border between them always falls halfway between the two eyes, however large either radius is. A pilot's camera takes a seat when it comes within that seat's `take_radius` of its eye, which [Where does a pilot's figure sit or stand?](../how-it-works/where-does-a-pilots-figure-sit-or-stand.md) describes in full.

We decided this on 2026-10-17, with the radius at 0.4m unless the profile gives one, and no check on how large it is.

## Picture it

Each seat is a bubble around its eye, and the Figures tab in Dual Input's app draws it so. Two balls of dough pressed together meet in a flat border, and two of unequal size bulge into each other. Our bubbles always meet flat, halfway between the eyes, so a larger bubble never takes ground from the seat beside it.

## What it was chosen over

**A radius kept under half the distance between two seats' eyes,** so no two bubbles overlap, as our first design for the figures had it. In the Baron 58P, whose eyes sat 0.49m apart by the seats we had then, that leaves each seat a small bubble, reaching under 0.25m from its eye. And a profile with a larger radius would need a check refusing it, with an error a profile author wouldn't understand.

With the nearest eye, an author can make one seat's bubble cover the whole left side of the 58P, and no check refuses it. The 58P's profile today puts its eyes 0.56m apart and keeps the 0.4m default, so the two bubbles overlap and split down the middle.

## What it costs

- **A held seat blocks its half.** Only the seat with the nearest eye can take the camera, so a camera nearest a seat another pilot holds takes no seat, even inside the free one's bubble. The pilot sees "This seat is taken" instead.
- **A seat's bubble can't reach past the midpoint into its neighbor's.** Where both bubbles hold the camera, the nearer eye takes it, so an author who wants one seat to win more of the space between two can only shrink the other seat's bubble, which leaves the other seat less room everywhere.

## In the code

`nearest` in `src/features/avatars/core/src/seats.rs` finds the seat whose radius holds the camera and whose eye is nearest, and `take` takes it unless another figure holds it. `TAKE_RADIUS` there is the 0.4m default.
