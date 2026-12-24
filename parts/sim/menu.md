---
name: The menu
also: [main menu, world map, Free flight, mainUi, start screen, home page, store, requestData, airport search, departure, stand, livery, launchFlight, Ready to fly, cooked components, cookedcomps, BlurPage, MasterPage, flow events, fs-base-ui]
date: 2026-12-18
---

The sim's menu is everything a pilot sees outside a flight: the start screen, the home page, Settings, and Free flight's world map, where a pilot picks an aircraft and a place to start and then starts the flight. It all runs in one of the sim's pages, `mainUi`, the menu's document.

Dual Input needs the menu for two things: loading an aircraft from the EFB app's aircraft picker, and [setting up a joining pilot's flight](../../notes/how-it-works/how-does-join-set-up-a-joiners-flight.md) at the pilot flying's spot. Both are the world map's own requests, which code in the menu's document can make, so Dual Input's package brings a script of ours into it. The notes here say how the world map is driven from code and how a package gets a script into the menu, measured with probes in `experiments/areas/interface/`.

The other pages the sim draws are under [pages](pages.md).

## Driving the world map

- [How does code set up a flight on the world map?](../../notes/findings/how-does-code-set-up-a-flight-on-the-world-map.md) With the world map's own requests to its store, from the menu's page.
- [Can the world map start a flight at a given spot?](../../notes/findings/can-the-world-map-start-a-flight-at-a-given-spot.md) Yes, from coordinates typed into its search.
- [Which of the sim's pages can make the world map's requests?](../../notes/findings/which-of-the-sims-pages-can-make-the-world-maps-requests.md) Only pages with the store, and the EFB's has none.
- [Can code in the menu tell which page is up?](../../notes/findings/can-code-in-the-menu-tell-which-page-is-up.md) Yes, though nothing we found takes the menu home.
- [Can a script in the menu take the sim to Ready to fly?](../../notes/findings/can-a-script-in-the-menu-take-the-sim-to-ready-to-fly.md) Yes, from a closed sim, with nobody at it.

## Getting a script in

- [How does a package get a script into the sim's menu?](../../notes/findings/how-does-a-package-get-a-script-into-the-sims-menu.md) By shipping its own copy of one of the menu's components.
- [Why does our package ship a copy of the sim's BlurPage?](../../notes/decisions/why-does-our-package-ship-a-copy-of-the-sims-blurpage.md) It's the smallest and plainest component the menu loads from its first screen.
- [Why do the world map's requests go through a script in the menu?](../../notes/decisions/why-do-the-world-maps-requests-go-through-a-script-in-the-menu.md) Because the EFB's page can't make them.
- [The menu script's second try at the departure search can't run in the menu's page](../../notes/items/the-menu-scripts-second-search-cant-run-in-the-menu.md), an item.
