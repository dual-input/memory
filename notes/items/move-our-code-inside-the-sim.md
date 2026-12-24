---
title: Move our code inside the sim
about: [project-memory, architecture/in-the-sim, sim/coherent-gt, sim/commbus]
date: 2026-12-24
type: upkeep
status: done
project: move-the-old-record
led_to: [how-does-the-core-connect-to-the-sim, how-does-a-feature-call-the-sim, how-does-the-core-know-what-the-sim-is-doing, how-does-the-core-know-which-aircraft-is-loaded, why-does-each-feature-have-its-own-connection-to-the-sim, what-does-the-sim-send-through-a-flight-load, what-reaches-a-program-when-the-sim-closes-or-crashes, when-can-a-program-connect-as-the-sim-boots, does-clearing-a-notification-group-cut-off-another, how-fast-does-a-value-cross-between-a-module-and-a-program, how-does-our-module-run-a-features-routine, what-can-a-routine-do-in-the-sim, what-happens-when-our-module-stops, why-does-a-features-work-in-the-sim-run-as-a-routine, what-does-a-rust-module-for-the-sim-need, what-javascript-does-coherent-gt-run, what-css-does-coherent-gt-keep, why-is-our-code-in-the-sim-compiled-to-es2017, what-does-the-coherent-gt-check-catch, which-aircraft-keep-their-state-on-the-commbus, what-does-the-a220-send-on-the-commbus, how-can-a-script-list-what-a-panel-hears-on-the-commbus, can-our-code-hear-an-avionics-event-bus, why-do-the-sims-pages-find-the-core-over-the-commbus, why-do-cockpit-panels-connect-only-in-a-session, a-stopped-module-can-leave-the-aircraft-frozen, try-the-rest-of-our-modules-cases-in-the-sim]
---

Dual Input runs a module and some panel code inside the sim, in a browser engine that's missing much of what others have. The limits we measured there decide how all of that code is written.

It's three parts now. [Dual Input in the sim](../../parts/architecture/in-the-sim.md) has our module, and points to the notes on our pages. [The sim connection](../../parts/architecture/core/sim-connection.md) is how the core reaches the sim. The [CommBus](../../parts/sim/commbus.md) is the sim's own message channel, where our pages find the core. The browser engine's limits are under [Coherent GT](../../parts/sim/coherent-gt.md), and `AGENTS.md` sends whoever writes panel code there.

`record/areas/commbus/` and what was left of `record/areas/core/` are gone, with `record/areas/architecture/coherent-gt.md`, decisions 009, 011, 017, 030, 031, and 054, ten entries of `record/areas/architecture/log.md`, sixteen sections of `record/areas/architecture/decisions.md`, and one of `record/areas/interface/decisions.md`. One raw result moved to `experiments/areas/core/results/`. The code's comments lost their 160 or so links to these.

The architecture's other pages stay for [building, testing, and releasing](move-building-testing-and-releasing.md), the list of names the sim shares among them.

The check corrected 39 details and found eight small facts that no note had. It also found a gap in the code, where [a stopped module can leave the aircraft frozen](a-stopped-module-can-leave-the-aircraft-frozen.md).
