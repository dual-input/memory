---
title: Why does Dual Input work out a hand's grip by itself?
about: [figures/hands]
date: 2026-12-20
rests_on: [can-the-way-a-control-moves-tell-how-a-hand-takes-it]
---

So that hands can look real without asking the people who write profiles for anything. Once a [figure](../../parts/figures.md) has fingers, its hand should take a button, a toggle, a knob, and a lever each in its own way, and the aircraft's own 3D model mostly says which is which. We decided it on 2026-12-20 (user). Nothing is built yet: it's part of [Figures that look like their pilot](../items/figures-that-look-like-their-pilot.md).

## How it's meant to work

- **Where we can read the aircraft's model,** a click already says which part of it the pilot hit. How that part moves, and how big it is, then picks the grip: a finger that presses, a finger that flips, thumb and forefinger, or the whole hand. [It matched the developers' own names for about 88% of the controls we could check](../findings/can-the-way-a-control-moves-tell-how-a-hand-takes-it.md). It works for any click, whether or not the profile syncs the control.
- **Where we can't,** the grip is guessed from the profile's entry: on and off suggests a toggle, a range of numbers a knob, and an event that only fires a button. This guess is untested, and will be wrong more often.

A wrong grip looks a little odd and does nothing else, since the control syncs the same either way. That's why a guess is good enough here.

## What it was chosen over

- **A field in the profile for each control's grip.** It would always be right, and it's one more thing to fill in for hundreds of controls, for looks alone. An author may still get a way to correct a single control that looks wrong, which isn't decided.
- **Thumb and forefinger for everything.** It suits knobs, toggles, and small levers, and looks wrong on a button.
- **The shape of the part alone.** A round button and a round knob look the same standing still, and move differently.
