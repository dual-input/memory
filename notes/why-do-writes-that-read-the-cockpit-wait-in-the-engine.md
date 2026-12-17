---
title: "A write that decides from readings waits in the engine until the write before it reads back, since no check inside the sim sees the change in time"
kind: decision
about: [sync/engine/writes]
date: 2026-11-19
rests_on: [how-soon-does-the-sim-show-an-autopilot-events-effect]
code: [src/engines/sync-engine/src/state.rs]
---

Altitude hold and vertical speed mode change together, and arrive as two changes in one go.
Altitude hold's event turns vertical speed mode off.
Vertical speed's toggle, still reading the mode on, then toggled it back on and altitude hold off.

| Option | Why not |
| --- | --- |
| Guard the toggle inside the sim, as FS Copilot's profile does | No route showed the first event's effect in the frame it was sent, so the guard reads the old mode too: wrong 15 times of 15 |
| Have our WASM module hold a guarded event for 3 frames | It would route every `K:` write through the module, and leaves `instrument()` entries and functions that read `state` unguarded |
| **Wait in the engine for the first write's read back** | |

The user picked the last on 2026-11-19.

Its price is [a slow catch-up where writes never land](a-catch-up-crawls-behind-writes-that-never-land.md).
