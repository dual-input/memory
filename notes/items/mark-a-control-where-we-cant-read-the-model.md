---
title: Mark a control where we can't read the aircraft's model
about: [figures/hands, profile-extension]
date: 2026-12-20
type: feature
status: new
project: seat-tool
needs: [sim]
code: [tools/profile-author/src/locations.rs]
---

In an aircraft whose 3D model Dual Input can't read, a figure's hand doesn't reach for what its pilot clicks. A profile can already give a control's place, its [`location`](../how-it-works/how-does-a-profile-place-the-figures.md#where-a-control-is), and by the code the hand then reaches there when the control changes, with no model needed. But our tool for marking those places, `locations` in `tools/profile-author`, finds them with the model, so in exactly these aircraft an author would have to work out the numbers by hand.

The idea: the author points at the control twice, from two places of the camera, and the control is where the two lines cross. That needs only the camera and the cursor, so it would work in every aircraft. In an aircraft we can read, a line through the cursor passed within 2mm of known spots ([how a click is found](../how-it-works/how-does-dual-input-find-the-spot-a-pilot-clicked.md#the-ray)), so two of them should cross close to the control. It's untried, and an aircraft whose model we can read would show how close.

What to think through:

- **A change the aircraft makes by itself** also brings the hand, which is why authors give a `location` only to controls it never moves. To use locations for clicks, the hand should come only when the pilot has just clicked.
- **A click on anything else,** or pointing at something, has no place. The nearest marked controls might say how far away the panel is there.
- **Whether a click brings the hand there today** follows from the code, and nobody has seen it in the sim. No live profile has a `location` yet.

The user was open to this on 2026-12-20, as a tool for authors. It belongs with [the question of whether the seat tool places controls too](decide-how-the-seat-tool-works.md).
