---
title: Which of the sim's pages can make the world map's requests?
about: [sim/menu, sim/pages]
date: 2026-10-25
evidence: measured
seen_on: ["MSFS 2024 SunRise 12.2.282174.999, on 2026-10-05 and 2026-10-06", "MSFS 2024, version not recorded, on 2026-10-25, with ChasePlane installed"]
code: [experiments/areas/interface/p20-efb-go-to.mjs, src/sim-package/pages/world-map.ts]
---

Only pages that have both `engine`, the bridge from a page's code to the sim, and the world map's store, where its code reads and changes the flight being set up. The menu's page, `mainUi`, made every request we tried. The toolbar's page and the world map's own atlas page chose a stand too, but the airport search answered only `mainUi`. The EFB's page has `engine` and no store, and it made none: its `engine.call` refuses the store's requests as "not bound".

The world map is Free flight's screen in the [menu](../../parts/sim/menu.md), where a pilot picks an aircraft, a livery, and a place to start. Its own code makes each change as a request to its store, `engine.call("requestData", path, arg)`, reads a list through `requestArrayElements`, and picks the departure through the airport search's events, sent with `engine.trigger` to the search's view listener (read in fs-base-ui 0.1.10, `html_ui/Global/pkg/base.bundle.js` and `html_ui/Global/lib.js`). How code drives it from there is in [how does code set up a flight on the world map?](how-does-code-set-up-a-flight-on-the-world-map.md).

## Each page, side by side

At the world map, our probe p20 made each request from one page and read the departure back from `mainUi`'s store, over four runs on 2026-10-25:

| Page | Has | Airport, by the search | Airport, by its world location | Stand, by `requestData` |
| --- | --- | --- | --- | --- |
| The menu's, `mainUi` | `engine` and the store | chosen in 203ms to 330ms | not tried | chosen in 30ms and 101ms |
| The toolbar's, `Global/Panel.html` | `engine` and the store | no answer in 4s | chosen in 205ms | chosen in 30ms and 100ms |
| The world map's atlas, `Global/atlas.html` | `engine` and the store | no answer in 4s | not tried | chosen in 24ms and 103ms |
| The EFB's, `efb_ui.html` | `engine`, `Coherent`, and the sim's `common.js`, no store | no answer in 4s, sent bare or through a view listener it registered itself | no change in 4s, sent with `engine.trigger` | refused by `engine.call`, and no change in 3s by `engine.trigger` |

- **The speeds follow the run, not the page.** Each page chose a different stand in each of the two runs that tried all four, and every page took about 100ms in the first of them and 24ms to 30ms in the second. On 2026-10-05 the search from `mainUi` set KSEA in 553ms, and a stand took 28ms.
- **By its world location** means two store requests in place of the search: `game/worldmap/worldLocations/fromICAO` with KPDX, then `game/currentFlight/setFreeflightDeparture` with the location's `uID`, 4452. The toolbar's page set KPDX that way.
- **Most of the world map's pages have the store.** On 2026-10-05, 8 of the world map's 14 pages had `engine` and the store, the toolbar's among them, and the EFB's had `engine` alone.

## What the EFB's page answered

Its `engine.call("requestData", ...)` rejected with `NoSuchMethod: requestData not bound. Call engine.trigger instead of engine.call if you do not bind nor need the result.` Following that advice changed nothing: the same stand sent with `engine.trigger` wasn't chosen in 3s, and `setFreeflightDeparture` sent the same way didn't change the departure in 4s. On 2026-10-06 its `engine.call` refused `requestArrayElements` the same way, while the toolbar's page changed the aircraft with the request it refused.

The airport search heard nothing either, whether the EFB's page sent its events bare or first registered a view listener of its own with the sim's `RegisterViewListener`, which reported ready.

So an app in the sim's EFB, [Dual Input's own](../../parts/efb-app.md) among them, can't set up a flight on the world map from its own page.

## The atlas page isn't the EFB's map app

On 2026-10-05 we wrote that the stand request also worked from "the document of Atlas, the EFB's map app". That page was the world map's own atlas page, `Global/atlas.html`, whose title is `atlas`, and it has `engine` and the store, as the EFB's page doesn't. So no page of the EFB's ever made one of these requests.

## Scripts in the toolbar's page

At the world map on 2026-10-25, the toolbar's page had loaded only the sim's own 14 scripts. ChasePlane was installed, and its toolbar icon loads its worker into that page in a flight. On 2026-10-06, in the menu, the toolbar's page drew no panel buttons, so our own toolbar icon's script loaded nowhere on the first visit. It loaded during a flight and stayed in the toolbar's page back in the menu, but there the airport search answered it nothing, sent bare or after the script registered the search's listener itself.

So the way an add-on's toolbar icon brings a script into that page, which [how does an add-on get a script into the toolbar's page?](how-does-an-add-on-get-a-script-into-the-toolbars-page.md) describes, doesn't put one there at the world map. A script gets into `mainUi` another way, in [how does a package get a script into the sim's menu?](how-does-a-package-get-a-script-into-the-sims-menu.md).

## The search once answered nothing in `mainUi`

On 2026-10-06, in one run a minute before the one that worked, the airport search answered nothing in `mainUi` too, for a reason we didn't find. Our script in the menu retries a search that hears nothing with the search's listener registered in its own page, but only where that page has the sim's `RegisterViewListener`, which p20 found missing from `mainUi` (`spot` in `src/sim-package/pages/world-map.ts`).

## What Dual Input does with it

Our script in the menu makes all of the world map's requests, for the EFB app's aircraft picker and its Join, and the EFB app asks for them through the core: [why do the world map's requests go through a script in the menu?](../decisions/why-do-the-world-maps-requests-go-through-a-script-in-the-menu.md).

## Not tried

- The airport by its world location from `mainUi` or the atlas page.
- Any add-on's script in the atlas page, or a way to bring one there.
- The search with coordinates, which Join uses today, from any page but `mainUi`.

## Where to check

In `experiments/areas/interface/results/`:

- every route, from all four pages: `p20-efb-go-to-2026-10-25-13-36-25.txt`
- the three runs before it: `p20-efb-go-to-2026-10-25-13-32-29.txt` and `-13-33-42.txt`, from the EFB's page and `mainUi`, and `-13-35-05.txt`, from all four

The atlas page's stand of 2026-10-05 is in `p07-world-map-2026-10-05-18-02-58.txt`. The 8 of 14 pages, the EFB's refusal of 2026-10-06, which ran from scratch scripts, and the toolbar's 14 scripts have no run file that records them.
