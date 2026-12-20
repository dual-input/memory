---
title: Figures that look like their pilot
about: [figures]
date: 2026-12-20
type: feature
status: new
project: better-figures
needs: [sim]
---

A crew member would look the way they made themselves in the sim's own menu, sit in their seat, walk around outside, and work the switches with real arms and fingers, in place of today's ball-and-stick figure. The user raised it on 2026-12-20, and wants to experiment first, to see whether it makes sense at all, before anything about it is decided.

What we know so far makes it look possible:

- [We can tell what a pilot's avatar looks like](../findings/can-we-tell-what-a-pilots-own-avatar-looks-like.md), in a form small enough to send to the crew.
- [A package of ours can put such a person together](../findings/can-our-figures-be-made-of-the-sims-own-people.md) from what the sim already has.
- [How a control moves mostly tells how a hand would take it](../findings/can-the-way-a-control-moves-tell-how-a-hand-takes-it.md): one finger for a button or a toggle, thumb and forefinger for a knob, the whole hand for a lever. So Dual Input might pick each grip by itself, with nothing asked of the people who write profiles. Where the aircraft's model can't be read, it could guess from the profile's entry, which is untested. A wrong grip would look a little odd and do nothing else.

## What to try first

One probe in the sim, with a single figure, since two things could end it:

1. **Can a figure get its looks while the sim runs?** A crew member's looks arrive in the middle of a session, and the sim reads packages only as it starts. The idea: our package ships a few empty figures, and we write a person's description over one before the sim first loads it. That worked for a texture, as long as [the file kept its size and the sim had never loaded it](../findings/does-the-sim-read-a-texture-file-again-after-it-changes.md), and nobody has tried it with a model.
2. **Can we pose its arms and fingers?** Seat it, and have it reach for a few switches from values of ours, worked out from shoulder to fingertip each frame.

The first step ran on 2026-12-20, on the ramp, and both came out well enough to go on: [an arm, an elbow, and fingers follow our numbers](../findings/can-our-figures-be-made-of-the-sims-own-people.md#moving-an-arm-by-our-own-numbers), and [one person was turned into another while the sim ran](../findings/can-our-figures-be-made-of-the-sims-own-people.md#changing-who-someone-is-while-the-sim-runs). The second step ran the same day: [someone sat in the Baron's right seat and reached for five of its controls](../findings/can-our-figures-be-made-of-the-sims-own-people.md#in-a-cockpit), and it looks right in pictures. Then our test pilot watched it [reach for whatever they clicked](../findings/can-our-figures-be-made-of-the-sims-own-people.md#moving-with-a-pilot-watching). They liked how it moves, it cost too little to show in the frame rate, and its broken face and late hand have been fixed since. The hand is at a control about 0.4 seconds after the click, which looked right to them, though the switch still moves first, as [it does with today's figures](../decisions/why-does-a-switch-move-before-the-hand-arrives.md).

What's left to find out before deciding anything:

- **What several cost the frame rate,** since one was too little to measure.
- **A way to hold them still in flight.** Held by a module, as today's figure is, [they shake too much to be used](../findings/can-our-figures-be-made-of-the-sims-own-people.md#in-flight) unless the frame rate is locked. [The figures shake in flight](the-figures-shake-in-flight.md) has what's been tried, and the one way left that we know of, attaching them through the aircraft's own files.
- **On a second PC.** [An avatar can arrive in the middle of a flight](../findings/can-our-figures-be-made-of-the-sims-own-people.md#give-each-texture-its-full-path), which worked twice on one PC, with the list read from that PC's own save. A page of ours would have to find the parts, in place of the sim's debugger. Some parts' files don't follow the names we know, so it also needs a way to see what's in a folder.
- **How many empty figures to ship.** Each can be filled once for each start of the sim, as far as we know, so a crew whose members come and go would use them up.
- **Women, and heavy and thin bodies.** Only an average man has been tried.

Off the sim, p57 measured how far real arms go, from the length of the skeleton's. In the Baron 58, 4% of the 239 controls with a telling name are in reach of a pilot sitting upright in the left seat, 78% leaning 30° and 97% leaning 45°. In the A350 it's 55% upright, and 82% leaning 15° (`experiments/areas/avatars/results/`, p57). That leaned the body as one stiff piece. With the shoulders and upper back helping, the five controls of the second step took 8° at most, the gear lever included.

Create it only once the flight is running, and start its animation files from copies of the sim's own, since [both have crashed the sim](../findings/can-our-figures-be-made-of-the-sims-own-people.md#what-crashed-the-sim) when done otherwise.

## To settle after that

- What shows when a part comes from an add-on the other PC doesn't have, or the pilot's avatar can't be read.
- How the crew tells pilots apart, which each figure's color does today.
- What a pilot sees of their own arms.
- Whether a pilot is asked before their looks go to the crew.

It changes how figures are made, sent, and posed, so it would be a stage of its own in the build plan. If it works, it takes the place of most fixes to the stick figure, such as [its model](the-figures-model-needs-work.md) and [its reaches](reaches-for-the-controls-look-janky.md), so run the probe before those.
