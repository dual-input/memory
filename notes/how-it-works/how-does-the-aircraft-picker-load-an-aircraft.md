---
title: How does the aircraft picker load an aircraft?
about: [efb-app/session-tab]
date: 2026-11-25
code: [src/platform/efb-shell/src/session/aircraft-picker.tsx, src/platform/efb-shell/src/session/pick.ts, src/platform/profile-loader/src/lib.rs, src/sim-package/pages/world-map.ts]
---

It asks the core, which has our script in the sim's menu select the aircraft on Free flight's world map, through the same store the world map's own aircraft list uses. That works only at the world map, so a press loads an aircraft there, and anywhere else the picker only lists them. The picker is a large popup over the EFB app listing every aircraft Dual Input has a profile for, each with a chip saying how well a shared cockpit works in it.

## Where it opens

Home offers it only in an aircraft no profile covers: from Switch to a supported aircraft, and from the "supported aircraft" link on the first visit's guide ([what the Session tab shows before a session](../decisions/what-does-the-session-tab-show-before-a-session.md)).

## What it lists

The popup, titled "Supported aircraft", lists every aircraft the published profiles cover, by maker and model, each with its status chip, sorted by name (`AircraftPicker` in `src/platform/efb-shell/src/session/aircraft-picker.tsx`). They come from the core's `profiles` slice, which takes them from the published profiles' index:

- **Installed**, first, with a count: the ones a package on this PC holds, each a tile, the whole of it the button.
- **Not installed**, then, with a count: plain rows, dimmed to 50%, which never load. When nothing is installed they show at full strength, since dimming every row would make the whole popup look disabled.

An aircraft counts as installed when a package on disk holds one of the folders its profile covers under `SimObjects\Airplanes\`, which the core's sim service looks for once for each folder. A streamed aircraft keeps no folder on disk, so it shows as not installed.

The line under the title says what a press does where the pilot is:

- **At the world map**, with an aircraft installed: "Click one to load it in the sim.", and each tile ends in Load. Simmers don't expect an EFB to change their aircraft, so the popup says so.
- **In a flight**: "To switch aircraft, end this flight and pick one on the world map.", and the tiles don't press.
- **Anywhere else**, such as the main menu: no line, and the tiles don't press.

## What a press does

1. The tile shows a spinner and "Loading…", and the other tiles dim to 40% and stop pressing.
2. The app sends the core `profiles.pick` with the aircraft's maker and model.
3. The core refuses unless the sim is at the world map and the menu script is running there. It finds the published profile by its maker and model, takes the first of its folders a package on disk holds, or its first folder if none is found, and asks the menu script to select the aircraft in that folder (`Profiles::pick` in `src/platform/profile-loader/src/lib.rs`).
4. The menu script refreshes the world map's aircraft list, finds the first entry in that folder, and selects it with `game/aircraft/configurator/setAircraftForConfigurator`. Then it waits up to 5s for the store's current aircraft to read back as that entry (`aircraft` in `src/sim-package/pages/world-map.ts`).
5. The sim loads the aircraft, as the world map always does, and tells the core.
6. Once the loaded aircraft is in one of the tile's folders, the tile says "Loaded" with a check, and the popup closes 0.5s later. Home then names the new aircraft, with its chip.

If the core refuses, or the menu script finds no entry or the store doesn't take it, the tile goes back to Load and a toast says "Dual Input couldn't load that aircraft".

The picker watches for the loaded aircraft's folder rather than its name, since a profile names its aircraft as its authors chose, while the sim names the loaded one from its `aircraft.cfg`, which may name a variant its own way or give a token of the sim's localization (`inFolders` in `src/platform/efb-shell/src/session/pick.ts`).

The menu script finds the entry by its folder too, read from the entry's thumbnail path, and skips entries the list marks unusable. The iniBuilds A380's folder held an entry for each preset (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-10-05), while the Black Square Baron 58P's held one (measured on MSFS 2024, 2026-11-17). A pick asks for no particular preset, so it loads the folder's first entry, and a variant of the aircraft can't be loaded from the picker ([an item](../items/the-aircraft-picker-loads-a-profiles-first-folder.md)).

The menu script is our script inside the sim's menu, which our copy of the sim's BlurPage component brings in. It also carries out [Join's requests](how-does-join-set-up-a-joiners-flight.md).

## Why only at the world map

The requests that change the aircraft are the world map's own, made to its store, and the EFB's page can't make them. At the world map, `engine.call("requestData", …)` from the EFB's page was rejected with "requestData not bound", while the menu's page, `mainUi`, made every request (measured on MSFS 2024, 2026-10-25, at Free flight's world map, `experiments/areas/interface/results/p20-efb-go-to-2026-10-25-13-36-25.txt`). From `mainUi`, `setAircraftForConfigurator` with an entry of `game/aircraft/aircraftList`, which held 138 aircraft, changed the world map's aircraft from the iniBuilds A380 to the A220-300 within 1s (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-10-05, `experiments/areas/interface/results/p08-world-map-aircraft-2026-10-05-19-31-33.txt`).

So a pick runs where Join's requests run, through the menu script at the world map. In a flight, the aircraft can change only by ending it, so the popup says to end the flight and pick on the world map.

## The status chips

Each aircraft's chip is its profile's status, one of four, which the profile's authors set. What each means belongs to the profile format, in [what a profile tells pilots](what-does-a-profile-tell-pilots.md). The start card shows the same chip for the loaded aircraft (`StatusBadge` in `aircraft-picker.tsx`):

| Status | Chip | Why |
| --- | --- | --- |
| Flawless | A pearl's sheen, lilac into sky, with a gem | It's the rare one, so it stands out |
| Complete | White, with a circled check | Brighter than Partial, so the two rank by brightness |
| Partial | Dimmer, with a half-filled circle | Its icon tells it from Complete at a glance, as well as its brightness |
| Experimental | Amber, with a flask | The aircraft may misbehave with two pilots, so it warns, and the flask sets it apart from the start card's plain amber "Not supported yet", which has no icon |

Each chip is soft: a faint fill of its color behind text in its color, as every status chip in the app is ([why the apps look the way they do](../decisions/why-do-the-apps-look-the-way-they-do.md)). The pearl's colors are its own rather than the palette's.

We settled the picker on 2026-10-29, and its chips on 2026-11-25.

## Left open

- **Whether the world map's list holds only aircraft the pilot owns.** Its entries carry `isUsable` and rental data, and that `isUsable` marks an owned aircraft is unverified.
- **The world map's thumbnails on the tiles**, once a session in the sim shows they can be read for the whole list.
