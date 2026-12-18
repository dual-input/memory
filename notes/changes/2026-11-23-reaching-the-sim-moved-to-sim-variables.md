---
title: Every feature can read and write the sim by name
about: [sync/state-sync]
for: [profile authors]
date: 2026-11-23
commits: [427a6972]
code: [src/platform/sim-variables/src/lib.rs, src/engines/sync-engine/src/once.rs]
---

Any part of Dual Input can now read and set an aircraft's controls by the names a profile uses, where only state sync could. The first to use it is the [profile extension](../../parts/profile-extension.md), our VS Code tool for writing profiles, which now shows live values from the sim and can run a single write to try it out.

A profile is the file that says how to sync an aircraft, and [state sync](../../parts/sync/state-sync.md) is the part that carries it out. The code that knows [how to reach the sim for each kind of name](../how-it-works/how-does-state-sync-reach-the-sim.md) moved out of it into a shared crate, `sim-variables`. The extension therefore reads and writes by the same routes as a real flight.

## What the move would have broken

We meant to move the code as it was. Building it showed four things that had worked only because state sync owned it:

- **When panels are answered.** Cockpit panels were told what to run as soon as a profile loaded, before any feature had said what it wanted to read. Now they're told once every feature has handled the load.
- **When the connection closes.** It closed with state sync's profile, so in shared code it would have stayed open after the session. `sim-variables` has a connection of its own that lasts one flight.
- **Which panels exist.** Reporting that no panel holds a gauge is right only while the extension keeps every panel open. For state sync, it would have failed controls whose panels hadn't connected yet. The check is now the extension's alone.
- **What a second engine does.** The extension runs its writes through a [sync engine](../../parts/sync/engine.md) of its own, the part that decides how to set a control. That one also put back controls its pilot may not move, which state sync's already does. An engine can now be loaded to do only what it's asked (`Engine::load_only_asked`).

The engine also gained two calls for the extension: `write_once` runs one control's write, and `plan` lists what that write would send, for the preview.
