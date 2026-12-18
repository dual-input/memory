---
title: Which of the sim's pages can read an `L:` variable?
about: [sim/variables, sim/pages]
date: 2026-10-08
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, SimConnect 12.2.0.0, "A2A PA-24-250, version not recorded"]
code: [src/sim-package/pages/banner.tsx, src/platform/efb-shell/src/sim-window.ts, experiments/areas/interface/p13-sim-links.mjs]
---

Every page that has the sim's `SimVar`, which is the EFB's, the cockpit panels', in-game panels', the livery pages', `VLogic`'s, and in a flight the toolbar's. The menu's own page, `mainUi`, can't, in the menu or in a flight, and neither can the toolbar while the sim is in the menu, nor five more of the sim's own pages. A page that can read one reads the same value by `SimVar.GetSimVarValue` and by the sim's native `simvar.getValue`.

An `L:` variable is a named number in one table the whole sim shares ([variables](../../parts/sim/variables.md)). A page is any screen the sim draws in HTML ([pages](../../parts/sim/pages.md)).

## What was measured

On 2026-10-08, in the A2A PA-24 parked, probe p13 wrote `L:CROSSCHECK_P13_PORT` through SimConnect, the sim's interface for outside programs, and ran code in every page the inspector listed to read it back:

| Page | In the main menu | In a flight |
| --- | --- | --- |
| `mainUi`, the menu's page | Can't: no `SimVar`, `simvar`, or `Coherent` | Can't |
| The toolbar | Can't, for the same reason | Reads it |
| The EFB | Reads it | Reads it |
| An in-game panel of ours | Not open | Reads it |
| The PA-24's 16 cockpit panels | None loaded | Read it |
| Three livery pages, and Parallel 42's two in-game panels | Read it | Read it |
| `VLogic` | Not there | Reads it |
| `atlas`, `notifications`, `transition`, `Mission Steps`, `Shared variables` | Can't | Can't |

Every page that read it read the value written, by both ways. A page that can't has neither `SimVar` nor `simvar` defined, and no `Coherent` either.

Reading one often is cheap and quick. Pollers in all 16 cockpit panels read `L:CROSSCHECK_P13_SESSION` every 500ms, and in four tries over two runs they opened their sockets 36ms to 547ms after the probe wrote 1, and closed them when it wrote 0. The pollers cost no frame time the run could measure ([what sockets in every cockpit panel cost](can-a-page-in-the-sim-reach-a-program-on-the-same-pc.md#what-sockets-in-every-cockpit-panel-cost)).

A value read in the main menu doesn't last into a flight, since [a flight load resets it](does-a-flight-load-reset-an-l-variable.md).

## What Dual Input does with it

- **The core's port doesn't go in one.** `mainUi`, where Dual Input's menu script runs ([how a package gets a script into the sim's menu](how-does-a-package-get-a-script-into-the-sims-menu.md)), couldn't read it, so the core announces its port on the CommBus, which every page we use hears ([which pages hear it](which-of-the-sims-pages-hear-the-commbus.md)).
- **The EFB app and the banner share their state through them,** in a flight, where both pages read them: whether the panel should open anew, whether to open the EFB for a click no core can carry, and whether our app is on screen (`src/platform/efb-shell/src/sim-window.ts`, `src/platform/efb-shell/src/landing.ts`, and `src/sim-package/pages/banner.tsx`). [How the banner's panel opens and closes](../how-it-works/how-does-the-banners-panel-open-and-close.md#what-the-two-pages-share) lists them.

## Where to check

The probe is `experiments/areas/interface/p13-sim-links.mjs`. Its results are `experiments/areas/interface/results/p13-sim-links-2026-10-08-13-39-22.txt`, with the menu and the flight, and `p13-sim-links-2026-10-08-13-54-50.txt`, a second flight.
