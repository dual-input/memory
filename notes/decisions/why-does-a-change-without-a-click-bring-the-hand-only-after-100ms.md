---
title: Why does a change without a click bring the hand only after 100ms?
about: [figures/hands]
date: 2026-10-17
rests_on: [what-does-the-58p-do-by-itself-while-its-frozen-and-moved]
code: [src/features/avatars/core/src/hands.rs, src/features/avatars/core/src/lib.rs, src/engines/profile-engine/src/features/avatars.rs]
---

Because one hand can only reach for one thing, and a home cockpit's panel or a single action in the aircraft can change many entries in the same instant. Waiting 100ms shows whether a change came alone. If another located entry changes in that time, no hand moves, rather than one darting to a control picked at random. The hand comes at all so the crew sees what a pilot changes from hardware or a key binding, not only what they click.

[Hands](../../parts/figures/hands.md) are the part of a figure that shows what its pilot does in the cockpit. An entry is one control or value in an aircraft's profile, and a located entry is one whose control the profile gives a `location`. [When does a change without a click bring the hand?](../how-it-works/when-does-a-change-without-a-click-bring-the-hand.md) describes how it works today, and [How does a profile place the figures?](../how-it-works/how-does-a-profile-place-the-figures.md) what the profile gives.

We decided the hand comes for such changes on 2026-10-04, and the rest on 2026-10-17.

## Why such a change brings the hand at all

In our first tests, our test pilot chose that only a click brings the hand. On 2026-10-04 we reversed that, so the crew also sees what a pilot changes from a home cockpit or a key binding, where otherwise their figure's hands would stay still while the cockpit changed. A click still brings the hand to where it clicked, since that's where the pilot's hand went. A located change brings it to the control's spot.

## Which controls get a location

Only a control a pilot moves with hardware or a key, and that the aircraft never moves by itself. Dual Input can't tell the two apart: the cockpit stream, which carries every cockpit change between the PCs, tells the figures about every change this PC sends, and a change the aircraft makes by itself syncs just like a pilot's. So a location on a control the aircraft moves would send the pilot flying's hand there unasked:

- The Baron 58P takes its wheel chocks away by itself once it moves ([What does the 58P do by itself while it's frozen and moved?](../findings/what-does-the-58p-do-by-itself-while-its-frozen-and-moved.md)).
- Its KFC 150 autopilot, disengaging, clears the flight director and six modes together (read in bksq-aircraft-baronpro 0.1.1, in `BaronProfessional_Base_INT.xml`).

Whether the sim's autopilot moves the 58P's elevator trim is unknown. A recording of a 58P flight would show what the aircraft moves by itself.

It's up to the profile's author, since only they know which is which. An entry imported from a module can't have a location at all, since a module is shared between cockpits that put the control in different places.

## Why 100ms

A panel of real switches can send many at once, and one action in the aircraft can change several entries, as the KFC 150's disengage does. Neither has one spot a hand could go. So a change waits 100ms, and another located entry changing in that time drops the reach, and starts the 100ms again for any that follow. 100ms is our pick for what counts as one instant, and nothing has measured how far apart a panel's changes really come.

## Why a `deadband`

A hardware lever is never quite still: its axis sends small changes all the time, and each would bring the hand. A threshold has to be in the entry's own units, and only the profile's author knows an axis's units and travel, so it's a field on the entry, `deadband`, beside its `location`. A change smaller than it from the last one that counted brings no hand. The author sets it as the location tool walks the entries.

The figures can't read state sync's types, since each feature of Dual Input stays apart from the others, so that removing one leaves the rest whole. So each kind of cockpit change says how to read its entry's number, and the cockpit stream hands the number on with the change.

## Why one reach for a run

A lever moved on a throttle quadrant, or a trim button held, sends one entry many changes a second, up to 20 for a state entry and as many as fire for an event entry. A hand reaching for each would hop. So a run is one reach: the hand stays on the spot while the changes go on, then hovers and goes home as after a click's release, as a held press does.

## Why never while a hand is out

A click on a switch that also has a location makes a change too. If both brought the hand, it would reach twice for one action. So while a hand is out from a press, or for another change, a located change adds nothing, and the hand goes where the pilot actually clicked.

## What it costs

- **A slow move isn't one reach.** A change under the `deadband` doesn't hold the hand on the spot, so a move slow enough that each change stays under it lets the hand go home and come back. With a `deadband` of 2, that's under about 3 units a second, found on the bench, off the sim, on 2026-11-04 ([the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md)). We left it to be tuned in the sim, and nobody has yet.
- **An entry's first change always brings the hand,** whatever its size, since there's nothing to measure it from.
- **Two things done at once bring nothing,** even when a pilot really did flip two switches together.

## History

- 2026-10-17: The hand came for a located change, but nothing said what counted as one instant or as noise on an axis.
- 2026-10-04: Only a click brought the hand.
