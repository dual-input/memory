---
title: A take-control button in the cockpit
about: [session/control, sim/objects]
date: 2026-12-25
type: feature
status: dropped
---

Dual Input would put a 3D button of its own in the cockpit, above the glareshield or stuck to a window, that a pilot presses to take control of the aircraft. We dropped it because two things already do its job, for a pilot in VR too (user, 2026-12-25): **Hold to take control** in Dual Input's app on the EFB, the tablet in the sim's cockpit, and a key or a button on their flight hardware that they bind ([how does a pilot take control?](../how-it-works/how-does-a-pilot-take-control.md)).

It would also be hard to build:

- **Holding it still.** An object that's part of the aircraft holds still, but adding one means changing another developer's package, which [Dual Input's own features don't do](../decisions/does-dual-input-ever-change-another-developers-package.md). An object our code places in every frame shakes in flight when frame times vary, typically by 37mm to 50mm in one test ([what holds an object still in a moving aircraft?](../findings/what-holds-an-object-still-in-a-moving-aircraft.md)). The sim can carry a few kinds of object along by a velocity instead. Of those, only a parachute doesn't show up as traffic, and it still shivers by about a millimeter, which our test pilot could see ([does the sim move an object by the velocity written to it?](../findings/does-the-sim-move-an-object-by-the-velocity-written-to-it.md)).
- **Pressing it.** A click on the button would also reach whatever is behind it in the cockpit, and nobody has tried to tell that a click landed on an object of ours.

The same goes for any other object of ours a pilot would press in the cockpit.

## History

- 2026-12-25: It was an idea for later. Dropped, since the EFB app and a bound key already do its job (user).
