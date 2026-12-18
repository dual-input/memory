---
title: Does a page's WebSocket close when the page goes?
about: [sim/pages]
date: 2026-10-08
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, SimConnect 12.2.0.0, "A2A PA-24-250, version not recorded"]
code: [src/platform/clients/src/lib.rs, experiments/areas/interface/p15-links-coverage.mjs]
---

No, not within the half minute we watched. When a cockpit panel reloaded, when an in-game panel closed, and when the pilot left a flight for the menu, none of the 18 sockets the probe watched closed: no close frame came, and no connection ended. A browser closes a page's sockets as the page unloads, which is what we expected. So a program a page talks to can't take a socket's close to mean its page went away.

A page is any screen the sim draws in HTML ([pages](../../parts/sim/pages.md)), and its WebSocket here is one to a program on the same PC, which [every page can open](can-a-page-in-the-sim-reach-a-program-on-the-same-pc.md).

## What was measured

On 2026-10-08, probe p15 started at the main menu with an in-game panel of ours installed, ran in the A2A PA-24 parked, then watched the pilot leave for the main menu. Each page's socket was opened from code the sim's inspector ran in it, to the probe on 127.0.0.1:

- **A reloaded cockpit panel.** `VCockpit37 - GNS_DISABLED` ran `location.reload()`, and its socket stayed open for the 23s left in the run.
- **A closed in-game panel.** The toolbar's page toggled our panel closed, and its socket stayed open for the 35s left in the run. Closing a panel destroyed its page in an earlier run, on 2026-10-04 ([how code opens an in-game panel](how-does-code-open-an-in-game-panel.md)), but this run didn't check that the page was gone.
- **Leaving the flight.** The sim sent `FLIGHT_END` and `BACK_TO_MAIN_MENU` 4s after the prompt to leave. When the run ended, 11s after the prompt, the inspector listed no cockpit panels, and all 16 of their sockets were still open.

The probe's own side closes as it should: Node 22.23.1's built-in WebSocket, which it also opened, sent a close frame and ended as soon as it closed.

## What's unmeasured

- How long the sim keeps a dead page's socket open past 35s, and whether it ever closes one by itself.
- Whether a page is really gone while its socket stays, for the closed in-game panel in this run.
- Other aircraft, and other kinds of page going away, such as the EFB's.

## What Dual Input does with it

The core can't wait for a socket to close, so it listens instead: each page and the core send each other something at least every 2s, and the core closes a socket it hasn't heard from in 8s (`tick` in `src/platform/clients/src/lib.rs`). [How the banner's panel opens and closes](../how-it-works/how-does-the-banners-panel-open-and-close.md) says how that plays out for the banner, through a closed panel and a Restart.

## Where to check

The probe is `experiments/areas/interface/p15-links-coverage.mjs`, and its results are `experiments/areas/interface/results/p15-links-coverage-2026-10-08-14-54-27.txt`. Its summary looks at the closed panel and the reloaded one 6s after each, and the 35s and 23s are the rest of the run, in which no socket ended.
