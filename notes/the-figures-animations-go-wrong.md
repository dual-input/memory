---
title: The figures' animations go wrong
kind: item
about: [figures]
date: 2026-12-17
type: bug
status: later
project: better-figures
needs: [go-over-the-figures-in-the-sim]
code: [src/features/avatars/routines/src]
---

The figures that show the pilots look wrong mostly when a pilot is on foot: the walk, the run, and the crouch all have visual faults. Nobody has written down exactly what goes wrong in each, so start from the list made while going over the figures in the sim.

Some of it is known, and is about how a pilot sees their own figure. Looking down on foot, the camera cuts into the figure's chest, which shows as a large arch. Their own arms also cover what's behind them, and their own hands are hidden for now, because nothing has shown that the sim can draw the figure see-through. We want both translucent, or the arms hidden too if that can't be done.

A pilot's own figure on foot also runs one frame behind them, about 5 cm at a walk. We accept that: moving it a frame ahead closed the gap, but made the figure overshoot and snap back at every stop.

We also left the head's fast turn for this work. The head turns with no slow start, and does most of a turn in about a third of a second, so it may need softening.

Each PC works out the movement itself, every frame, in `src/features/avatars/routines/src`: `lib.rs` has the walk and run, `solve.rs` turns a pose into the figure's joints, and `ease.rs` smooths the head and hands. `tools/figure-viewer` plays walks, runs, and crouches through the same code in a browser, so much of this can be tuned without the sim.
