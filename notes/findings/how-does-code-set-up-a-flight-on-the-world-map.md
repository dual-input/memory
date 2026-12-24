---
title: How does code set up a flight on the world map?
about: [sim/menu]
date: 2026-10-25
evidence: measured
seen_on: [MSFS 2024 SU6, SunRise 12.2.282174.999, iniBuilds A380 and A220-300, Black Square Baron 58P Professional]
code: [src/sim-package/pages/world-map.ts, experiments/areas/interface/p07-world-map.mjs, experiments/areas/interface/p08-world-map-aircraft.mjs, experiments/areas/interface/p20-efb-go-to.mjs]
---

It makes the world map's own requests, from code in the menu's page, `mainUi`. Free flight's world map, where a pilot picks an aircraft and a place to start, keeps everything the pilot picks in a store of the sim's. Code changes the store with `engine.call("requestData", path, arg)` and reads it back with `window._globalDataLoader.getData(path)`. These requests set the departure airport, the stand, the aircraft, and its livery, and start the flight, as clicks on the world map would. The departure airport goes through the world map's airport search, which answers only in `mainUi`, or by the airport's world location.

None of the documented functions of SimConnect, the interface the sim offers outside programs, sets the world map. We found the requests by reading the world map's own code: picking a stand sends `setDepartureTaxiIndex.request(taxi.ID)` to the store, and the store's `request()` is `engine.call("requestData", path, arg)` (read in fs-base-ui 0.1.10, `html_ui/Global/pkg/base.bundle.js`, `FreeflightPlanCombobox`, and `html_ui/Global/lib.js`, `GlobalDataListener.request`).

## The requests

Measured on MSFS 2024 SunRise 12.2.282174.999 on 2026-10-05, at Free flight's world map, from code the sim's inspector ran in `mainUi`. That page has `engine` and the store, but no `Coherent`.

| Sets | Request | What it did |
| --- | --- | --- |
| The departure airport, by the search | `engine.trigger("EVENT_TO_VIEW_LISTENER", "JS_LISTENER_AIRPORT_SEARCH", "AIRPORT_INPUT_TEXT", <uid>, "KSEA", "ON_DEPARTURE_AIRPORT_SELECTED")`, then, with the result's index and database, `engine.trigger("EVENT_TO_VIEW_LISTENER", "JS_LISTENER_AIRPORT_SEARCH", "ON_DEPARTURE_AIRPORT_SELECTED", index, database)` | 4 results came back, and the selection made KSEA the departure in 553ms, with its 145 stands and 6 runways under `game/currentFlight/gameFlight/departure` |
| The departure airport, by its world location | `requestData` on `game/worldmap/worldLocations/fromICAO` with `KPDX`, then on `game/currentFlight/setFreeflightDeparture` with the location's `uID`, 4452 | Made KPDX the departure in 205ms, from the toolbar's page (2026-10-25) |
| The stand | `requestData` on `game/currentFlight/setDepartureTaxiIndex` with the stand's `ID`, not its place in the list | Chose GATE N 17 -- GATE MEDIUM, ID 38, in 28ms |
| A runway to start on | `requestData` on `game/currentFlight/setDepartureRunwayIndex` with the runway's `ID`, as for a stand | Chose the runway in 0.45s, and the Baron 58P then stood on it with both engines running (2026-11-17) |
| The aircraft | `requestData` on `game/aircraft/configurator/setAircraftForConfigurator` with `"<aircraftId>\|\|<variationIndex>"` from the aircraft's entry in `game/aircraft/aircraftList`, such as `134\|\|12` | Changed `game/aircraft/currentAircraft` from the iniBuilds A380 to the A220-300 within 1s, and the world map showed the A220 |
| The livery | `requestData` on `game/aircraft/configurator/saveVariationId` with an entry's `id` from `game/aircraft/configurator/liveries`, such as `16442315337606401108:1` | Set Air Canada's, one of the A220's 12 |
| The start | `requestData` on `game/currentFlight/launchFlight` with `""` | Started the flight, and `FlightLoaded` came 0.7s later |

After that start, SimConnect read `TITLE` "A220-300" and `LIVERY NAME` "Air Canada A220-300", at KSEA's gate N 17. A Baron 58P started the same way the next day read no `LIVERY NAME` at all, and its livery showed only at the end of its `TITLE` ([can a script in the menu take the sim to Ready to fly?](can-a-script-in-the-menu-take-the-sim-to-ready-to-fly.md)).

The stand that p07 then chose from the world map's atlas page, PARKING 140 -- RAMP CARGO, went into the flight file. After Fly, its `[Departure]` read `GateName=PARKING; GateNumber=140`, and the aircraft stood at a cargo ramp. A gate with a letter is written with an underscore for the space: the list's GATE N 17 -- GATE MEDIUM is `GateName=GATE_N` and `GateNumber=17` in the file (2026-11-17), so code that compares the two has to allow for it.

The world map's own calls write their paths in capitals, such as `Game/CurrentFlight/SetCustomDepartureTypeIndex`. Ours are lowercase, and each took effect.

## Reading the store's lists

A list is read the way the world map's own list code reads it. `engine.call("requestArrayElements", path, 0, count)` answers with the list's length, 138 for `game/aircraft/aircraftList`, and each entry is then at `<path>/<index>`. The A380's folder had an entry for each of its presets ([how the aircraft picker loads an aircraft](../how-it-works/how-does-the-aircraft-picker-load-an-aircraft.md)).

In p08's first run, `game/aircraft/aircraftList` held no list, so no aircraft was picked.

## How the search's results come back

The results came back as the event `ResultsUpdated`, carrying the `uid` the search was sent with. p07 listened both for `ResultsUpdated` on its own and for it inside `EVENT_FROM_VIEW_LISTENER`, and got them. The first version of p08 listened only for `ResultsUpdated` on its own, and got nothing. So the results come inside `EVENT_FROM_VIEW_LISTENER`, or both ways.

## Which pages can make the requests

8 of the world map's 14 pages have `engine` and the store, the toolbar's page and the world map's atlas page among them. A stand request worked from each of those we tried. The airport search answered only `mainUi`. The EFB's page has `engine` but no store, and made none of the requests. [Which of the sim's pages can make the world map's requests](which-of-the-sims-pages-can-make-the-world-maps-requests.md) has the page-by-page measurements of 2026-10-25.

## A start with no departure

With no departure set, `launchFlight` brought up the sim's "Unexpected error" dialog, "You cannot launch this flight and enter the sim.", and no `FlightLoaded` followed. The world map's own Start flight button stays disabled until there's a departure.

## What Dual Input does with it

Dual Input's menu script makes these requests in `mainUi` (`src/sim-package/pages/world-map.ts`). It runs only what the core's sim service hands it. It answers the aircraft and the departure only once the store reads back what was set, and the livery and the start once the store has taken the request, or says why it couldn't:

- **The aircraft:** it asks for `game/aircraft/updateAircraftList`, reads the list, picks the entry whose aircraft folder, taken from the entry's thumbnail path, is the one asked for, and sends `setAircraftForConfigurator`. Then it waits up to 5s for `currentAircraft` to read back as that entry.
- **The livery:** it finds the entry by its title and sends `saveVariationId`.
- **The start:** `launchFlight`.
- **The departure:** it doesn't use an airport or a stand. It gives the pilot flying's coordinates to the same airport search ([can the world map start a flight at a given spot?](can-the-world-map-start-a-flight-at-a-given-spot.md)).

Why these requests go through a script in the menu, rather than from the EFB app, is in [why the world map's requests go through a script in the menu](../decisions/why-do-the-world-maps-requests-go-through-a-script-in-the-menu.md). How the script gets into the menu is in [how a package gets a script into the sim's menu](how-does-a-package-get-a-script-into-the-sims-menu.md).

## Where to check

In `experiments/areas/interface/results/`, where each 2026-10-05 run also has a `.ndjson` and a folder of screenshots of the same name:

- The departure and the stand: `p07-world-map-2026-10-05-18-02-58.txt`.
- A start with no departure: `p08-world-map-aircraft-2026-10-05-19-29-24.txt`.
- The aircraft and livery: `-19-31-33.txt`.
- The whole chain to `FlightLoaded`: `-19-32-47.txt`.
- The route by world location, from the toolbar's page: `p20-efb-go-to-2026-10-25-13-36-25.txt`.

## History

- 2026-10-25: We had written that the stand request also worked from "Atlas, the EFB's map app". It was the world map's own atlas page, `Global/atlas.html`, which has the store, as the EFB's page doesn't. The EFB's page can't make any of the requests.
