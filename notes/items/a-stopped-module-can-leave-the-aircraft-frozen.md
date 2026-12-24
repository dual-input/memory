---
title: A stopped module can leave the aircraft frozen
about: [architecture/in-the-sim, sim/freezing]
date: 2026-12-24
type: bug
status: new
code: [src/platform/sim-service/src/module.rs, tools/bench/scenarios/sim-module.ts]
---

Dual Input's module inside the sim freezes a pilot's aircraft in preflight, and while another pilot flies. If the module crashes, it can't let go again, so the core, our program beside the sim, does it when the freeze should end: when preflight ends, or the pilot takes control or leaves. But the core does that only once it has marked the module as Stopped. In two cases it hasn't, and the aircraft stays frozen until the pilot restarts the sim:

- **The freeze ends too soon after the crash.** Stopped takes 3 seconds, counted only in a flight that isn't paused. A pilot who takes control before that, or after a crash in a pause or a load, gets an aircraft that doesn't move.
- **The core restarted after the crash.** A new core has never heard from the module, so it calls it Missing, and never Stopped. After 3 seconds the pilot also reads "Reinstall Dual Input with the sim closed to fly together again", when a restart of the sim is all they need.

Nobody has seen our module crash, so nobody has met this. It follows from `end` and `check_stall` in `src/platform/sim-service/src/module.rs`. [What happens when our module stops?](../how-it-works/what-happens-when-our-module-stops.md) has the whole of it.

One way out is for `end` to send the release whenever the last routine that freezes ends, whatever the module's status. A module that runs turns the freeze off by itself in the same moment, so the extra events should change nothing, which a check in the sim would have to show. [The same release misses a pilot on foot](a-stopped-module-leaves-the-aircraft-frozen-on-foot.md), so fix the two together.
