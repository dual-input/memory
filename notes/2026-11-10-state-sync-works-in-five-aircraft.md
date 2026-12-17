---
title: State sync works in five aircraft
kind: change
about: [sync/state-sync]
date: 2026-11-10
commits: [6ff68b65]
code: [src/features/state-sync/]
---

State sync joins the engine to the sim, and passed its cases in the 58P, L-1011, Fenix A320, A220, and A350.

What the sim showed, and what changed for it:

- A catch-up stayed open forever behind six `instrument()` entries no panel could read. Such a write now counts as made after 1.5s.
- No aircraft heard an `H:` event from our module, until it was [fired as calculator code](how-does-a-wasm-module-fire-an-h-event.md).
- SimConnect lists input events in capitals, so names are matched whatever their case.

What the code review found, that neither the bench nor the sim had:

- A catch-up asked just before the pilot flying's profile loaded was answered with almost nothing. State sync now waits 1.5s after a load.
- A gap in feeding our WASM module fired its last batch again, and a toggle fired twice undoes itself.
- A profile unloaded during a stepping write held the stream for the rest of the session.

**Watch for:** anything that ends a write early, such as an unload, a stop, or a replacement, has to tell the stream, or every later message waits. `Out::Stepped` is how.
