---
title: The menu script's second try at the departure search can't run in the menu's page
about: [sim/menu]
date: 2026-12-18
type: bug
status: new
minor: true
code: [src/sim-package/pages/world-map.ts]
---

When Join's search for the pilot flying's spot hears nothing, the menu script tries once more with the search's listener registered in its own page, but only where that page has the sim's `RegisterViewListener` (`spot` in `src/sim-package/pages/world-map.ts`). The menu script runs in the menu's page, `mainUi`, and p20 read `RegisterViewListener` there as undefined, at Free flight's world map (measured on MSFS 2024, 2026-10-25, `experiments/areas/interface/results/p20-efb-go-to-2026-10-25-13-36-25.txt`). So the second try never runs, and a search that hears nothing fails Join's spot at once.

The second try is there because once, in p10, the search answered nothing for a reason we never found ([how a package gets a script into the menu](../findings/how-does-a-package-get-a-script-into-the-sims-menu.md)). `mainUi`'s own view listeners take their events after `ADD_VIEW_LISTENER` is triggered, which our page client already does for the CommBus ([which pages hear the CommBus](../findings/which-of-the-sims-pages-hear-the-commbus.md)), so that may be the way to register the search's listener there. Either make the second try work that way, which takes a run in the sim to see it, or take it out, since it can't help as it is.

The checkers of the move of [what we found in the sim's EFB and menu](move-what-we-found-in-the-sims-efb-and-menu.md) found this, reading the code against p20's results.
