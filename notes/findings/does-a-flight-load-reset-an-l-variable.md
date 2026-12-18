---
title: Does a flight load reset an `L:` variable?
about: [sim/variables]
date: 2026-10-08
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, SimConnect 12.2.0.0, "A2A PA-24-250, version not recorded"]
code: [src/platform/efb-shell/src/landing.ts, src/platform/efb-shell/src/sim-window.ts, src/sim-package/pages/banner.tsx]
---

Yes. An `L:` variable written in the main menu read 0 once a flight had loaded, and one written again in the flight held for the rest of the run. So anything that relies on one has to write it again after each flight load, and anything that reads one has to take 0 as nothing written yet.

An `L:` variable is a named number in one table the whole sim shares, which every aircraft and add-on sees ([variables](../../parts/sim/variables.md)).

## What was measured

On 2026-10-08, probe p13 wrote `L:CROSSCHECK_P13_PORT` through SimConnect, the sim's interface for outside programs, with `SimConnect_SetDataOnSimObject`:

| When | SimConnect read |
| --- | --- |
| In the main menu, after the write of 61203 | 61203 |
| In the A2A PA-24's flight, before any write | 0 |
| In the flight, after writing 61203 again | 61203, for the rest of the run |

Every page in the flight that can read an `L:` variable read the second write's value too ([which pages can](which-of-the-sims-pages-can-read-an-l-variable.md)).

What we haven't run: whether a value written in a flight survives the next flight load, or a Restart; and whether a value written from a page, rather than through SimConnect, resets the same way. The load we measured was from the main menu to a flight.

## What Dual Input does with it

The EFB app and the banner, two pages of ours in a flight, share state through `L:` variables, and each is built so a reset to 0 does no harm ([what the two pages share](../how-it-works/how-does-the-banners-panel-open-and-close.md#what-the-two-pages-share)):

- **An ask counts up from 0,** and 0 is never an ask. The banner adds 1 to its variable for each ask (`ask` in `src/sim-package/pages/banner.tsx`), and the EFB app acts only on a value that changed and isn't 0 (`askedAgain` in `src/platform/efb-shell/src/landing.ts`). So a load's reset reads as no ask, rather than one.
- **A state is written again whenever it reads wrong.** Every 500ms the EFB app reads whether our app is on screen from its variable, and writes it if it differs (`tellBannerOnScreen` in `src/platform/efb-shell/src/sim-window.ts`), so a load's reset gets put back.

The core doesn't keep its port in an `L:` variable, for this reason and because the menu's page can't read one: it [announces itself on the CommBus](which-of-the-sims-pages-hear-the-commbus.md) instead.

## Where to check

The probe is `experiments/areas/interface/p13-sim-links.mjs`, and its results are `experiments/areas/interface/results/p13-sim-links-2026-10-08-13-39-22.txt`, whose line "SimConnect's reads of L:CROSSCHECK_P13_PORT" holds the three reads.
