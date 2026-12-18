---
title: Can the world map start a flight at a given spot?
about: [sim/menu]
date: 2026-12-06
evidence: measured
seen_on: [MSFS 2024, its build not recorded, Asobo C172]
code: [src/sim-package/pages/world-map.ts, experiments/areas/interface/p42-world-map-spot.mjs, experiments/areas/interface/p43-world-map-coordinates.mjs]
---

Yes. The world map's airport search takes coordinates. Typed as `latitude,longitude` in decimal degrees, they come back as one result, and selecting that result makes the spot the departure, as a spot clicked on the map would be. A spot offers three starts: in the air at 1,500ft, on the ground shut down, or on the ground ready for takeoff. A flight started on the ground there put a C172 within 0.21m of the coordinates. The start has to be picked after the spot, since selecting a departure resets it.

## A clicked spot, as the store holds it

The world map keeps what the pilot picks in a store of the sim's ([how code sets up a flight on the world map](how-does-code-set-up-a-flight-on-the-world-map.md)). On 2026-12-06, through the inspector in `mainUi`, the menu's page, probe p42 read what a click on the map puts there. Someone at the sim clicked a spot on KSFO's apron and made it the departure.

- **The spot is a world location of its own**, with `isCustom` true, `uID` 2, and the title `@fs-base,TT:MENU.LOCATIONTYPE_WAYPOINT_CUSTOM_DEPARTURE`. Its coordinates are only text, in `dms`: `37° 37' 12.52" N, 122° 23' 46.07" W`. It has no latitude or longitude field.
- **Its starts** are in `airportInfos.customDepartureTypes`, each with an `ID`: 0 "Airborne - 1500 Feet", 1 "On ground - Shut down", and 2 "On ground - Ready for takeoff". The names are in the pilot's language, so code picks a start by its ID.
- **Picking a start** from the world map's dropdown sent `Game/CurrentFlight/SetCustomDepartureTypeIndex` with the start's ID. Until a start is picked, the departure's `customType` reads 3.
- **An airport has no such starts**: with KSEA as the departure, `customDepartureTypes` was empty.

In the world map's code, every request that sets the departure takes an ID, whether of a world location or of a stand, runway, helipad, or start within one. None takes coordinates (read in fs-base-ui, `html_ui/Global/pkg/base.bundle.js`, `FreeflightPlanCombobox` and `_onDepartureIdChanged`). A clicked spot comes from the sim's own map code, and reaches the page only as a finished world location (read in fs-base-ui-pages, `Pages/WorldMapLocationInfos/WorldMapLocationInfos.js`).

## The search takes coordinates

The airport search is sent as `AIRPORT_INPUT_TEXT` to the view listener `JS_LISTENER_AIRPORT_SEARCH`, the same way as when searching for an airport. Given `37.6228394,-122.3961306`, or the same with a space in place of the comma, it answered one result of type `SearchResultData_LLA`. The result carries `LLA`, its latitude, longitude, and altitude, and the same coordinates as text in `DMS_lat` and `DMS_long`. Given the clicked spot's own `dms` text, in degrees, minutes, and seconds, it found nothing.

Probe p43 then made a typed spot the departure and started from it. It searched for `37.6201440,-122.3961310`, and the answer came in 129ms. Selecting the result with `ON_DEPARTURE_AIRPORT_SELECTED` made the spot the departure 248ms after the search. The departure's `dms` was the result's `DMS_lat` and `DMS_long` joined by a comma and a space, and its list held the same three starts. Start 1 then read back 931ms after the search.

The store keeps a spot's coordinates as 32-bit floats: it held -122.39613342 for -122.396131.

## Setting a departure resets its start

Setting the clicked spot again by its `uID`, with `game/currentFlight/setFreeflightDeparture`, made it the departure again, with `customType` back at 3. Started like that, the flight began in the air. So the start goes last, after the departure is set.

## Where each start put the aircraft

All in the C172, at the spot near KSFO:

| Start | Where the aircraft was | Its engine |
| --- | --- | --- |
| 1, on the ground shut down, from typed coordinates | 0.21m from them, on the ground, heading 111° true, and still 0.19m to 0.20m from them over the next 20s. The pilot was on foot beside it | Off |
| 2, on the ground ready for takeoff, from typed coordinates | 0.21m from them, then 0.16m from 1s on, on the ground | Running, at about 1,930 rpm |
| None picked, from the clicked spot | 370.2m north of the spot, at 1,529ft above sea level and 1,516ft above the ground, at the probe's first read, taken once the pilot was already flying | Running 15s later |

The aircraft stood within a millimeter of the point the store kept, so most of the 0.21m comes from the 32-bit floats. Where an airborne start puts the aircraft, from a clicked spot or from coordinates, we haven't measured beyond that one read.

## Guesses that did nothing

p42 tried 36 store requests with coordinates. It sent each of 12 guessed paths, such as `game/worldmap/worldLocations/fromLatLon`, `createCustom`, and `game/currentFlight/setFreeflightDeparture`, three ways: as decimal degrees, as degrees, minutes, and seconds, and as JSON. Every request resolved, and none changed the departure. So the store accepts any path, and a request that resolves proves nothing; only reading the store back does.

## What Dual Input does with it

Dual Input's menu script sets a departure this way (`spot` in `src/sim-package/pages/world-map.ts`). It searches for the coordinates, written to 7 decimals, and takes the result of type `SearchResultData_LLA`. Unless the departure is already that spot, it selects the result and waits for the departure's `dms` to match the result's. Then it sets the start by its ID with `game/currentFlight/setCustomDepartureTypeIndex` and waits for `customType` to read it back. If the search answers nothing and its page has the sim's `RegisterViewListener`, it registers the search's listener there and tries once more. How Join chooses the coordinates and the start is the session's business, not this note's ([where a joiner's aircraft goes as they enter the flight](../how-it-works/where-does-a-joiners-aircraft-go-as-they-enter-the-flight.md)).

## Where to check

`experiments/areas/interface/results/p42-world-map-spot-2026-12-06-08-40-28.txt`, the clicked spot, the guesses, and the airborne start, with every call the menu's and the atlas page's own code made while the spot was set. And `p43-world-map-coordinates-2026-12-06-08-59-26.txt`, the typed spot, with both ground starts read every second for 20s.
