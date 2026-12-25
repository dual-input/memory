---
title: Join from any page, and Rejoin after a crash
about: [session, sim/menu]
date: 2026-12-25
type: feature
status: later
needs: [sim]
code: [src/features/go-to/core/src/lib.rs, src/features/go-to/core/src/join.rs, src/sim-package/pages/menu.ts, src/sim-package/pages/world-map.ts, src/apps/desktop/src/jobs.rs, src/apps/desktop/src/jobs/sim.rs]
---

A pilot could get into their friend's flight from wherever their sim is, and after a crash, get back in with one press. Today both go through one page of the sim: Join, which sets up a pilot's flight at their friend's aircraft, works only at Free flight's world map.

These are two ideas, and the second needs part of the first:

- **Join from any page.** We put it off until after the first version (user, 2026-10-05).
- **Rejoin.** On the PC whose sim crashed, the tray app, Dual Input's small Windows program, comes up with a Rejoin button. It starts the sim and puts the pilot back where the aircraft is, in the air if it's flying (user, 2026-10-07).

## What happens today

**Join.** The pilot goes to the world map themselves. Join then [sets the aircraft, the livery, and the spot](../how-it-works/how-does-join-set-up-a-joiners-flight.md), and can start the flight and press Ready to fly too. A pilot who's in another flight has to end it first.

**A crash.** The crew is told: "James's sim crashed", and "They're still in the session." James keeps their place in the session, so they have no code to type. They start the sim, go to the world map, and press Join, and their cockpit catches up, except for [what doesn't come back](../how-it-works/what-comes-back-after-something-goes-down.md), such as display pages.

If James was flying, control has passed to another pilot in the flight. If there was none, and the flight had started, the session has ended, and there's nothing to rejoin.

## What it can stand on

- **A test has done the whole way.** With nobody at the PC, a script of ours went [from a closed sim to Ready to fly](../findings/can-a-script-in-the-menu-take-the-sim-to-ready-to-fly.md) in 164.5 seconds, 132 of them the sim starting up. It pressed Start and Free flight on the way. Dual Input's own menu script has no press for those two yet. The test's press is in `experiments/areas/interface/menu/build.mjs`, and the two buttons' names are in `experiments/areas/interface/p10-menu-package.mjs`.
- **A script can tell the pages apart:** [the start screen, the home page, the world map, Settings, and Ready to fly](../findings/can-code-in-the-menu-tell-which-page-is-up.md). Ours reports only the world map, the rest of the menu, and a flight.
- **The tray app can start the sim.** It does so for Restart the sim (`src/apps/desktop/src/jobs/sim.rs`).
- **The core knows a crash from a close.** The core is Dual Input's main program on each PC. It [tells the two apart](../how-it-works/how-does-the-core-know-what-the-sim-is-doing.md#a-close-or-a-crash), and keeps running without the sim for as long as the session goes on.

A sim that has just started always begins at the start screen, as far as we've seen. So Rejoin would need only the presses for Start and Free flight before Join's own steps, and not a way from every page.

## What's missing

- **A way out of the other pages.** Nothing we found [takes the menu to its home page](../findings/can-code-in-the-menu-tell-which-page-is-up.md#nothing-we-found-takes-the-menu-home) unless the sim's window is in front. So we agreed that Join reads where the pilot is, checks that each step worked, and shows an error on a page it doesn't know (user, 2026-10-06). How to end a flight the pilot is in, nobody has looked at.
- **Somewhere to press Join.** Dual Input's app is on the EFB, the sim's tablet, which opens only at the world map and in a flight.
- **A word between the tray app and the core.** The tray app hears the sim's process end, but not why, and [holds no connection to the core](../decisions/why-is-the-efb-app-dual-inputs-one-full-window.md). It has to learn that the sim crashed, and tell the core that the pilot wants back in. Windows does give a program's exit code as it ends, which was [0 for a close and another number for a crash](../findings/what-reaches-a-program-when-the-sim-closes-or-crashes.md). The tray app already gets that code for the sim, but throws it away (`find_sim` in `src/apps/desktop/src/jobs.rs`).

Loading the flight from outside, without the menu, is no way around this. It [crashed the sim](../findings/can-a-program-load-a-flight-with-nobody-at-the-sim.md) on 5 of about 30 loads.

## What to find out first

1. **Does Join work with the pilot flying in the air?** The world map can start a flight there, but [Join hasn't been tried that way](try-join-with-the-pilot-flying-in-the-air.md), and Rejoin would often end in just this.
2. **What does the sim show first after a crash?** Nobody has looked whether another screen comes before the usual ones. Start it again after the next real crash and note each page.
3. **Will Steam start it?** Steam refuses while [a program the sim started is still running](../findings/why-wont-steam-start-the-sim-after-it-closes.md), as the Fenix A320's does. Whether a crash leaves such programs behind too is unverified. The same try would show it, with the Fenix installed.
4. **Does it work on the Microsoft Store edition?** Neither starting the sim nor pressing through its menu has been tried there.

## What to decide

- Where a pilot presses Join when the EFB can't open.
- Whether Rejoin also shows for a pilot who closed the sim themselves while the session goes on.
