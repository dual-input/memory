---
title: Figures that look like their pilot
about: [figures]
date: 2026-12-20
type: feature
status: new
project: better-figures
needs: [sim]
---

A crew member would look the way they made themselves in the sim's own menu, sit in their seat, walk around outside, and work the switches with real arms and fingers, in place of today's ball-and-stick figure. The user asked for it on 2026-12-20.

What we know so far makes it look possible:

- [We can tell what a pilot's avatar looks like](../findings/can-we-tell-what-a-pilots-own-avatar-looks-like.md), in a form small enough to send to the crew.
- [A package of ours can put such a person together](../findings/can-our-figures-be-made-of-the-sims-own-people.md) from what the sim already has.
- [Dual Input picks each grip by itself](../decisions/why-does-dual-input-work-out-a-hands-grip-by-itself.md), so profiles need nothing new.

## What to try first

One probe in the sim, with a single figure, since two things could end it:

1. **Can a figure get its looks while the sim runs?** A crew member's looks arrive in the middle of a session, and the sim reads packages only as it starts. The idea: our package ships a few empty figures, and we write a person's description over one before the sim first loads it. That worked for a texture, as long as [the file kept its size and the sim had never loaded it](../findings/does-the-sim-read-a-texture-file-again-after-it-changes.md), and nobody has tried it with a model.
2. **Can we pose its arms and fingers?** Seat it, and have it reach for a few switches from values of ours, worked out from shoulder to fingertip each frame.

Create it only once the flight is running, and start its animation files from copies of the sim's own, since [both have crashed the sim](../findings/can-our-figures-be-made-of-the-sims-own-people.md#what-crashed-the-sim) when done otherwise.

## To settle after that

- What shows when a part comes from an add-on the other PC doesn't have, or the pilot's avatar can't be read.
- How the crew tells pilots apart, which each figure's color does today.
- What a pilot sees of their own arms.
- Whether a pilot is asked before their looks go to the crew.

It changes how figures are made, sent, and posed, so it would be a stage of its own in the build plan. If it works, it takes the place of most fixes to the stick figure, such as [its model](the-figures-model-needs-work.md) and [its reaches](reaches-for-the-controls-look-janky.md), so run the probe before those.
