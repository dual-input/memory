---
title: Reaches for the controls look janky
about: [figures]
date: 2026-12-17
type: bug
status: later
project: better-figures
needs: [go-over-the-figures-in-the-sim]
code: [src/features/avatars/core/src/hands.rs, src/features/avatars/routines/src/ease.rs]
---

When a pilot clicks a switch, their figure's hand goes out to it and comes back, and we find that movement janky. What exactly looks wrong isn't written down yet, so start from what going over the figures in the sim finds. One lead is that [a hand's way home isn't the one our test pilot tuned](a-hands-way-home-isnt-the-one-our-pilot-tuned.md).

Today the hand gets most of the way to the control in 0.15 seconds, stays a moment after the click, and goes back in 0.3 seconds. The arm is a straight stick from shoulder to hand that gets longer and shorter, with no elbow. The switch itself doesn't wait for the hand, so with a slower reach the hand would arrive further behind it.

The code is in two places. `src/features/avatars/core/src/hands.rs` decides which hand goes, where, and for how long, and `src/features/avatars/routines/src/ease.rs` has the movement itself. The time the hand takes to go home is in both, as `HOME` and `HOME_S`, so change them together.

A hand can also reach for a change that no click made, if the control's entry in the aircraft's profile has a `location`. An entry can set a `deadband` too, so that small changes don't bring the hand, and a slow, steady change may then send it back and forth.
