---
title: The VS Code extension that people write profiles with
kind: overview
name: Profile extension
also: [VS Code extension, Dual Input Profiles]
date: 2026-12-17
code: [src/apps/profile-extension, src/features/authoring]
---

Dual Input Profiles is the VS Code extension people use to write profiles. A profile is a YAML file that tells Dual Input, a shared cockpit for Microsoft Flight Simulator 2024, which of an aircraft's switches, knobs, and displays to keep the same on every pilot's PC, and how. We call the people who write them profile authors.

While an author types, the extension completes and checks the profile, and it formats it at each save. With the aircraft loaded and a Dual Input session running, it also works with the sim: it shows live values beside the profile's lines, runs a single entry to see what it does, and records what the author does in the cockpit to play it back as if another pilot had done it. Saving the file reloads the profile for everyone in the session within seconds.

It also gets authors the existing profiles and sends their changes to us, so they never need git. A submission is reviewed on our Discord server, and once it's approved, it's published for every pilot.

The part VS Code runs is in `src/apps/profile-extension`. The completion and checks come from a language server in `tools/profile-builder`, and what needs the sim goes through `src/features/authoring` in the core, Dual Input's main program.

The memory so far holds only the open work on the extension. Everything else about it, and about the profiles' format, is still in the project's old record, in `record/areas/profiles`.
