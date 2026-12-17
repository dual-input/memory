---
title: The simple people that show where the other pilots are, in their seats and on foot
kind: overview
name: Figures
also: [avatars]
date: 2026-12-17
code: [src/features/avatars]
---

Figures are simple ball-and-stick people that show where the other pilots are when you fly together in Dual Input, a shared cockpit for Microsoft Flight Simulator 2024. Each pilot has one in their own color. It sits in their seat, turns its head as they look around, and reaches for the controls they click, and when they get out of the aircraft, it walks around outside.

Each PC works out its own pilot's pose from their camera and mouse and sends it to the others. Every PC then draws the figures itself, frame by frame, with a routine called `Figure` in Dual Input's module inside the sim.

A figure needs to know where the seats are, which comes from the aircraft's profile, the file that tells Dual Input what to sync in that aircraft. With a profile that has no seats, pilots inside the aircraft show as floating heads, and with no profile, there are no figures. For a hand to reach what a pilot clicks, Dual Input also has to read the aircraft's 3D model, which it can't do for encrypted Marketplace aircraft.

Figures are off unless a pilot turns them on, because they don't look right yet, and the Figures tab in Dual Input's app says so.

The code is in `src/features/avatars`. It and the old record call the figures avatars, while in anything pilots read, "figure" is ours and "avatar" is the sim's own character.

The memory so far holds only the open work on the figures. Everything else about them is still in the project's old record, in `record/areas/avatars`.
