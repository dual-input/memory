---
title: Decide how the seat tool works
about: [profile-extension, figures]
date: 2026-12-17
type: question
status: later
project: seat-tool
code: [tools/profile-author]
---

An aircraft's profile says where its seats are, so Dual Input can draw each pilot as a figure sitting in one. We want the people who write profiles to place those seats from the VS Code extension: a figure shows in the sim, they move it until it sits right, and the extension writes the numbers. How that works is to be designed with the user before anything is built.

Start from the tool we already have, `seats` in `tools/profile-author`, which runs only from our repository. It makes a first guess from what the sim and the aircraft's model say about the seats, lets you point at a cushion to put the figure there, and shows the figure while you adjust it. What it writes for each seat is where the figure's hip is in the aircraft, and where its knees, feet, and eyes are from there. A seat also needs a name, and can say which way it faces, how near the camera has to come to take it, and which variants of the aircraft have it. The fields are in `src/engines/profile-engine/src/features/avatars.rs`.

To decide:

- Which controls move the figure, and where they are. The extension's Dual Input panel in VS Code is the likely place. We once thought of arrows on the figure itself, to drag in the sim. Telling that the cursor is on one is only arithmetic, but the click also reaches the sim, so the arrows would have to stay clear of the aircraft's controls, and nobody has looked for a way to hold a click back.
- Whether it needs a Dual Input session. The extension's other tools that work in the sim do today, while `profile-author` runs without one.
- What an author does when Dual Input can't read the aircraft's model, as with encrypted Marketplace aircraft and those the sim streams instead of installing. Two starts don't need the model: [the seats the sim lists](../findings/which-seats-does-the-sim-list-for-an-aircraft.md), which it does for the Phenom 300E and the A380, both encrypted in part, and where the author's camera is. Today's tool uses neither there, since it stops when it can't build the model.
- Whether it also places controls' `location`s, the points a figure's hand reaches for, which `profile-author` has a second command for.
