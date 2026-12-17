---
title: Seat tool in the profile extension
kind: project
about: [profile-extension, figures]
date: 2026-12-17
status: later
---

Dual Input can show each pilot as a figure in their seat, but only if the aircraft's profile says where the seats are. A profile is the file that tells Dual Input what to sync in an aircraft, and people outside the project write them. Today they'd have to work out each seat's position as numbers in meters and type them in, which is guesswork. The tool we use ourselves, which shows the figure in the sim while we place it, runs only from Dual Input's repository.

This project brings that to the profile extension, the VS Code extension authors already write profiles in. The sim shows a figure in the seat, the author moves it until it sits right, and the extension writes the seat into the profile.

It's for later, after Better figures.

It's done when an author can place an aircraft's seats from the extension, without our repository, and the docs explain how. The docs have no page on seats until then, and What's in a profile tells authors the feature is still being built, so that line changes too.

The plan has it as stage 29 in `record/areas/build/plan.md`.
