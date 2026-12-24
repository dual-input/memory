---
name: Figures
also: [avatars, pose, seat, take radius, walkaround, on foot, Figure routine, DUALINPUT_FIGURE_PILOT, invisible uniform, outfit]
date: 2026-12-18
code: [src/features/avatars]
---

Figures are simple ball-and-stick people that show where the other pilots are when you fly together. Each pilot has one in their own color.

A pilot's figure sits in their seat, turns its head as they look around, and reaches for the controls they click, and when they get out of the aircraft, it walks around outside.

Each PC works out its own pilot's pose from their camera and mouse and sends it to the others. Every PC then draws the figures itself, frame by frame, with a routine called `Figure` in Dual Input's module inside the sim.

A figure needs to know where the seats are, which comes from the aircraft's profile, the file that tells Dual Input what to sync in that aircraft ([How does a profile place the figures?](../notes/how-it-works/how-does-a-profile-place-the-figures.md)). What the sim itself says about an aircraft's seats is under [seats](sim/seats.md). With a profile that has no seats, pilots inside the aircraft show as floating heads, and with no profile, there are no figures. For a hand to reach what a pilot clicks, Dual Input also has to read the aircraft's 3D model, which it can't do for encrypted Marketplace aircraft.

Figures are off unless a pilot turns them on, because they don't look right yet, and the Figures tab in Dual Input's app says so. [Better figures](../notes/projects/better-figures.md) is the project to fix them.

The code is in `src/features/avatars`. It calls the figures avatars, while in anything pilots read, "figure" is ours and "avatar" is the sim's own character.

## Start here

- [What does a pilot's PC send for their figure?](../notes/how-it-works/what-does-a-pilots-pc-send-for-their-figure.md) The pose, the one message that crosses between the PCs.
- [How does each PC draw the figures?](../notes/how-it-works/how-does-each-pc-draw-the-figures.md)
- [What are the figures' known limits?](../notes/how-it-works/what-are-the-figures-known-limits.md)

## Where a figure is

- [Where does a pilot's figure sit or stand?](../notes/how-it-works/where-does-a-pilots-figure-sit-or-stand.md) In a seat, as a head, or on foot, from where the camera is.
- [Why does the nearest eye take a seat?](../notes/decisions/why-does-the-nearest-eye-take-a-seat.md)
- [How does a figure move on foot?](../notes/how-it-works/how-does-a-figure-move-on-foot.md)
- [How well does a figure on foot keep to its pilot?](../notes/findings/how-well-does-a-figure-on-foot-keep-to-its-pilot.md)
- [Why does a pilot's own core work out their figure?](../notes/decisions/why-does-a-pilots-own-core-work-out-their-figure.md)

## How it's drawn

- [Why does each PC draw every figure itself?](../notes/decisions/why-does-each-pc-draw-every-figure-itself.md)
- [What does a figure look like?](../notes/how-it-works/what-does-a-figure-look-like.md)
- [What holds an object still in a moving aircraft?](../notes/findings/what-holds-an-object-still-in-a-moving-aircraft.md) Why a figure is placed from inside the sim. The rest of what we found about [objects](sim/objects.md) and [the pilot's avatar](sim/avatar.md) is with the sim.
- [What does a figure show when its pilot can't be reached?](../notes/how-it-works/what-does-a-figure-show-when-its-pilot-cant-be-reached.md)
- [How does a pilot hide the sim's own avatar?](../notes/how-it-works/how-does-a-pilot-hide-the-sims-own-avatar.md)
- On a PC that follows the pilot flying, `Figure` seats the figures on the pose `Follow` writes: [How does a following PC draw the aircraft?](../notes/how-it-works/how-does-a-following-pc-draw-the-aircraft.md#how-the-figures-find-the-aircraft)

## Figures that look like their pilot

An idea, with nothing built: [Figures that look like their pilot](../notes/items/figures-that-look-like-their-pilot.md).

- [Can we tell what a pilot's own avatar looks like?](../notes/findings/can-we-tell-what-a-pilots-own-avatar-looks-like.md)
- [Can our figures be made of the sim's own people?](../notes/findings/can-our-figures-be-made-of-the-sims-own-people.md)

## Inside it

- [Hands](figures/hands.md): what a figure's hands reach for, and how one holds the yoke.
- [The aircraft model](figures/aircraft-model.md): Dual Input's own copy of the aircraft's 3D model, which a click's hand needs, and [what the figures do without it](../notes/how-it-works/what-do-the-figures-do-when-a-pc-cant-read-the-aircrafts-model.md).

## For profile authors

A profile's `seats` and its entries' `location` place the figures ([How does a profile place the figures?](../notes/how-it-works/how-does-a-profile-place-the-figures.md)), and [the seat tool](../notes/projects/seat-tool.md) is the project to let authors place seats from the profile extension.
