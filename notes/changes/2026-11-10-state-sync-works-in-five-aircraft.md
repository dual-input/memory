---
title: State sync works in five aircraft
about: [sync/state-sync]
for: [pilots]
date: 2026-11-10
commits: [6ff68b65]
code: [src/features/state-sync/]
---

A switch, knob, or lever moved in one cockpit now moves in the other, in the real sim. It passed its tests in the Baron 58P, L-1011, Fenix A320, A220, and A350, with a simulated second pilot.

This is the work of [state sync](../../parts/sync/state-sync.md), which connects the [sync engine](../../parts/sync/engine.md), the part that decides what to send and write, to the sim and to the other pilots' PCs.

## What the sim showed

- **A catch-up could stay open forever.** [A catch-up](../how-it-works/how-does-a-catch-up-run.md) sets one cockpit to the pilot flying's values, and until it ends, nothing done in that cockpit reaches the crew. One waited for six values that are read from inside a gauge (`instrument()` in a profile), and the simulated pilot had no cockpit panel to read them. A catch-up's write still waiting for its first reading 1.5 seconds after the catch-up starts now counts as made, and is reported as never landed.
- **No aircraft heard the `H:` events we fired.** [These](../../parts/sim/html-events.md) are messages to the cockpit's instruments, and the sim's own function for sending them failed. Our module inside the sim now [fires them as calculator code](../findings/how-does-a-wasm-module-fire-an-h-event.md), the sim's scripting language.
- **The sim lists [input events](../../parts/sim/input-events.md), its names for an aircraft's controls, in capitals.** Profiles spell them as the aircraft's files do, so names are now matched whatever their case.

## What the code review found

Neither the test bench nor the sim had shown these three:

- **A catch-up could come back almost empty,** if it was asked for just before the pilot flying's profile loaded, the file that lists what to sync. State sync now waits 1.5 seconds after a load, so that every control has been read.
- **A toggle could fire twice, which undoes it.** If the core, Dual Input's main program, stopped feeding our module for a moment, the module ran its last batch of events again afterwards. Now it runs each batch once.
- **Unloading a profile could stop sync for the rest of the session.** If it happened while a knob was being turned in steps, the [cockpit stream](../../parts/sync/cockpit-stream.md), which carries changes between the PCs, went on waiting for the last step.

**Watch for:** anything that ends a write early, such as an unload, a stop, or a newer value. It has to tell the stream, or every later message waits. The engine does that with `Out::Stepped`, and at an unload state sync does it itself.
