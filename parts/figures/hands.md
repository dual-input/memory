---
name: Hands
also: [reach, click, press, drag, wheel notch, right click, ray, cursor, yoke, grip, thumb, location, deadband, located change]
date: 2026-12-18
code: [src/features/avatars/core/src/hands.rs, src/features/avatars/core/src/mouse.rs, src/features/avatars/core/src/ray.rs]
---

A figure's hands show what its pilot is doing in the cockpit: one reaches for the switch or knob the pilot clicks, or for a control they moved some other way, and the pilot flying's figure holds the yoke in front of its seat.

The pilot's own core decides where each hand goes and when, and sends it in their pose. Every PC then eases each hand toward its target, and places a hand on a yoke where its own yoke is.

## A click

- [How does Dual Input find the spot a pilot clicked?](../../notes/how-it-works/how-does-dual-input-find-the-spot-a-pilot-clicked.md) A line from the camera through the cursor into the aircraft model.
- [Which presses bring a figure's hand?](../../notes/how-it-works/which-presses-bring-a-figures-hand.md)
- [Which hand reaches, and when does it go back?](../../notes/how-it-works/which-hand-reaches-and-when-does-it-go-back.md)
- [Why does a hand go where the pilot clicks?](../../notes/decisions/why-does-a-hand-go-where-the-pilot-clicks.md) And not by the control's name.
- [Why does the ray start from the camera in the aircraft's frame?](../../notes/decisions/why-does-the-ray-start-from-the-camera-in-the-aircrafts-frame.md)
- [Why does a drag glide inside and follow a fresh cast outside?](../../notes/decisions/why-does-a-drag-glide-inside-and-follow-a-fresh-cast-outside.md)

What we measured:

- [How closely does a click ray find the control?](../../notes/findings/how-closely-does-a-click-ray-find-the-control.md) Within 2mm in a parked cockpit.
- [How does a click differ from a look?](../../notes/findings/how-does-a-click-differ-from-a-look.md) A press of the right button can be either.
- [What does the cursor meet during a drag?](../../notes/findings/what-does-the-cursor-meet-during-a-drag.md)
- [Which window is under the cursor?](../../notes/findings/which-window-is-under-the-cursor.md) And in front, which isn't the same.

## The yoke

- [How does a figure's hand hold the yoke?](../../notes/how-it-works/how-does-a-figures-hand-hold-the-yoke.md)
- [Why do the hands follow a pilot's habits?](../../notes/decisions/why-do-the-hands-follow-a-pilots-habits.md) Only the pilot flying holds a yoke, and how the times were tuned.
- [How do aircraft mark and move their yokes and sticks?](../../notes/findings/how-do-aircraft-mark-and-move-their-yokes-and-sticks.md) Where a hand goes, read from the aircraft's own model.
- [Which hand habits looked right to a pilot?](../../notes/findings/which-hand-habits-looked-right-to-a-pilot.md)

## A change made without a click

- [When does a change without a click bring the hand?](../../notes/how-it-works/when-does-a-change-without-a-click-bring-the-hand.md) From a home cockpit's switch or a key, where the profile gives the control's `location`.
- [Why does a change without a click bring the hand only after 100ms?](../../notes/decisions/why-does-a-change-without-a-click-bring-the-hand-only-after-100ms.md)
- [Why does a switch move before the figure's hand gets there?](../../notes/decisions/why-does-a-switch-move-before-the-hand-arrives.md)

## Fingers

A figure has none yet, and its hands are balls. Whether it could have real ones is an experiment, in [Figures that look like their pilot](../../notes/items/figures-that-look-like-their-pilot.md).

- [Can the way a control moves tell how a hand takes it?](../../notes/findings/can-the-way-a-control-moves-tell-how-a-hand-takes-it.md) For about 88% of the controls we could check.

## Open

- [Mark a control where we can't read the aircraft's model](../../notes/items/mark-a-control-where-we-cant-read-the-model.md)
- [Reaches for the controls look janky](../../notes/items/reaches-for-the-controls-look-janky.md), and [a hand's way home isn't the one our pilot tuned](../../notes/items/a-hands-way-home-isnt-the-one-our-pilot-tuned.md)
- [A click on a window over the sim brings a hand](../../notes/items/a-click-on-a-window-over-the-sim-brings-a-hand.md)
- [The figures don't know when a pilot is in VR](../../notes/items/the-figures-dont-know-when-a-pilot-is-in-vr.md)
