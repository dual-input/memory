---
title: Does Raw Input see an Xbox controller's buttons?
about: [architecture/core/helper]
date: 2026-10-23
evidence: measured
seen_on: [our development machine, Windows 11, 2026-10-23]
code: [src/apps/core-helper/src/input.rs]
---

No. With an Xbox controller on a USB cable, Raw Input gave the core helper none of its buttons in 10s, even with only a terminal in front. The core helper is the small program the core starts for the pilot's keys, buttons, mouse, and sound, and it reads keys and buttons through Raw Input ([how](../how-it-works/how-does-the-helper-read-a-bound-key-or-button.md)). It always runs in the background, so it never sees them.

So a pilot can't bind an Xbox controller's button to take control today. Reading one would take XInput, Windows' own interface for Xbox controllers, which no feature asks for yet. The helper has no XInput code: `src/apps/core-helper/src/input.rs` reads keyboards, joysticks, gamepads, and multi-axis controllers through Raw Input alone.

## How we know

It was one of stage 6's cases at the desk, on 2026-10-23, run through `node tools/sim/core-helper.ts person` with release builds of a bench core and the real helper. The case asked the person at the PC to press the controller's A button within 10s, and the helper reported nothing. The same run's other device case, a throttle's button, crossed as it should.

Result: `experiments/areas/core/results/2026-10-23-stage-6-session.txt`, step 4.
