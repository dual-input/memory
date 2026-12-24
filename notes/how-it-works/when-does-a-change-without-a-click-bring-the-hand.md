---
title: When does a change without a click bring the hand?
about: [figures/hands]
date: 2026-11-04
code: [src/features/avatars/core/src/lib.rs, src/features/avatars/core/src/hands.rs, src/platform/cockpit-stream/src/lib.rs, src/features/state-sync/core/src/lib.rs]
---

When a pilot's PC sends the crew a change to an entry whose control the profile gives a `location`, and 100ms then pass with no other such entry changing and no hand already out. Their figure's hand then reaches for the control's spot, stays there while the entry keeps changing, and goes home as after a click. A change made with no click is one from a home cockpit's switch, a key binding, or anything else that isn't the mouse. A small change to a number entry with a `deadband` brings no hand.

[Hands](../../parts/figures/hands.md) are the part of a figure that shows what its pilot does in the cockpit. What a profile gives for this, `location` and `deadband`, and which entries an author gives them to, is in [How does a profile place the figures?](how-does-a-profile-place-the-figures.md). Why the hand comes for such a change at all, and why the 100ms, is in [Why does a change without a click bring the hand only after 100ms?](../decisions/why-does-a-change-without-a-click-bring-the-hand-only-after-100ms.md).

## What starts it

The cockpit stream is the part of Dual Input that carries every cockpit change between the PCs. Each time this PC sends one of its own changes, the stream tells the rest of the core, with the entry it's for and the entry's number, where the kind of change says how to read it (`CockpitSent` in `src/platform/cockpit-stream/src/lib.rs`). State sync's changes say so, and so do its fired events. The core's figure feature then goes through these steps (`sent` in `src/features/avatars/core/src/lib.rs`):

1. **Is the entry located?** The profile has to give it a `location` for this pilot's variant of the aircraft. Otherwise nothing happens.
2. **Is it past its `deadband`?** For an entry with a `deadband` and a number, a change smaller than the `deadband` from the number it had the last time a change got past this step brings no hand. That number is kept for the rest of the profile's load, and an entry's first change always gets past, since there's nothing to measure from yet.
3. **Where does the hand go?** Its center goes one hand's radius, 3.8cm, from the location toward the figure's eye. Which hand goes follows the same rules as a click, by the side of the seat's wheel the location is on ([Which hand reaches, and when does it go back?](which-hand-reaches-and-when-does-it-go-back.md)). A pilot with no figure yet, before their camera has been read, brings no hand.
4. **Wait 100ms** (below).

It's only this PC's own changes. A change that arrives from another PC moves nothing here: that pilot's PC reaches their figure's hand, and the pose it sends carries it to everyone.

## The 100ms wait

The reach waits 100ms from the entry's first change (`located` and `tick` in `src/features/avatars/core/src/hands.rs`), and is dropped:

- **if another located entry changes in that time.** Each such change starts the 100ms again, so a hardware panel that sends many switches at once brings no hand at all, not even after it's done.
- **if a hand is already out,** from a click, a wheel notch, or a reach for another entry. So a click on a switch that also has a location brings one reach, the click's, and the change it makes adds nothing.
- **if the pilot clicks** during the wait. The click's hand goes instead.

More changes of the same entry during the wait keep it waiting, without starting the 100ms again, and move its target to the newest.

## One reach for a run

Once the hand is out for an entry, each new change of that entry that gets past its `deadband` keeps the hand on the spot for another 150ms. So a lever moved on a throttle quadrant, or a trim button held, brings one reach, however long it lasts. The cockpit stream sends a state entry's changes at most 20 times a second ([How are cockpit messages spaced?](how-are-cockpit-messages-spaced.md)), well inside that, and doesn't hold back an event entry's firings at all.

When the changes stop, the hand does what it does after a click's release: it stays 150ms on the spot, then hovers 1.5cm farther toward the eye for 500ms, then goes home.

A slow run isn't always one reach, a known limit. A change under the `deadband` doesn't hold the hand on the spot, so a move slow enough that each change stays under it lets the hand go home and come back. With a `deadband` of 2, that's a move under about 3 units a second, since the hand stays 650ms in all after the last change that counted (the bench, off the sim, on 2026-11-04, [the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md)). Nothing yet says how slow real levers move.

## On foot

A located change on foot reaches the same way, from the pilot's figure standing on the ground, with its eye 1.6m above its feet, and the hand on the location's side of the way the figure faces. `Figure`, the routine in Dual Input's module inside the sim that draws the figures, has the arm touch a spot up to 3m away, and point at one farther off with the hand 0.6m out.

## Where to check

- `sent` in `src/features/avatars/core/src/lib.rs`, and `reached` on `Avatars`, the numbers kept for each `deadband`.
- `located` and `tick` in `hands.rs`, with the tests `a_located_change_waits_100ms_and_two_entries_at_once_bring_no_hand` and `a_run_of_one_entrys_changes_keeps_its_hand_on_the_spot`. `SETTLE` is the 100ms.
- `.entry(...)` where state sync registers its kinds, in `src/features/state-sync/core/src/lib.rs`, which says how each reads the entry's number.
