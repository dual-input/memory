---
title: Can the sim list an aircraft's versions before one loads?
about: [sim/packages]
date: 2026-11-26
evidence: measured
seen_on: ["MSFS 2024, version not recorded"]
code: [experiments/areas/profiles/p06-aircraft-store.mjs, src/platform/sim-service/src/aircraft.rs]
---

Only by name. The aircraft store behind the sim's world map lists an aircraft's versions, which it calls variations, each with a title and a picture, and every picture's path names the aircraft's folder. But only 3 of the 8 aircraft we read kept the pictures in their presets' folders, so the store is no source for a preset's path. The sim reports that path only when the preset loads.

A preset is one version of an aircraft, inside the aircraft's folder (see [packages](../../parts/sim/packages.md)). A profile, the file that tells Dual Input what to sync in an aircraft, tells versions apart by their paths, so a profile's author needs them. We read the store to see whether the profile extension could list an aircraft's presets for its author to pick from, before they load each one.

So we didn't build that. When an author adds an aircraft to a profile, the extension takes the path the loaded aircraft reported, its folder or its preset, and an author adds each preset that needs a variant of its own by loading it.

## What the store holds

The store lives in the menu's document, `mainUi`, and p06 read it through the sim's inspector without changing anything, on 2026-11-26:

- **`game/aircraft/configurator/items`** lists the selected aircraft's variations. Each has an `id`, a `title`, an `imageUrl`, and a `directoryPath`, which was empty on every item we read.
- **In a flight**, the store still holds the loaded aircraft as `game/aircraft/currentAircraft`, with its variations, and the loaded one marked `isSelected`.
- **One aircraft can span two folders.** The store lists the Cessna 172 as one aircraft with 19 variations across [both its folders](which-versions-does-the-c172-come-in.md), and titles them "Basic", "G1000 Skis", and so on, where the aircraft's own title reads "C172SP Classic Passengers".
- **The page the pilot is on didn't change the variations.** On the Pilatus PC-6's configuration page, its 4 items read as they had at the world map and in its flight. The aircraft list, `game/aircraft/aircraftList`, held only the PC-6 there, against 138 aircraft elsewhere. The menu asks for `game/aircraft/updateAircraftList` before it reads that list, and whether that brings the 138 back on this page wasn't tried.

## Where each aircraft keeps its pictures

| Aircraft | Its variations' pictures sit in | So they name |
| --- | --- | --- |
| Asobo Cessna 172 | Each preset's folder, as `asobo_c172sp_g1000/presets/asobo/c172sp_avionics_passengers_skis/thumbnail/` | Each preset |
| iniBuilds A380-800 | Each of its 4 presets' folders, as `inibuilds-a380/presets/inibuilds/a380-800_rr` | Each preset |
| iniBuilds A350-900 | Each of its 2 presets' folders, `A350/presets/inibuilds/a350-900_default_cabin` and `a350-900_no_cabin` | Each preset |
| Pilatus PC-6 | Its liveries, as `microsoft-pilatus-pc6/liveries/microsoft/gauge_wheels_01/` for "Classic / Wheels", which loads as `microsoft-pilatus-pc6/presets/microsoft/pc-6_gauge_wheels` | The folder |
| Fenix A320 IAE WF | Its livery, 1 item, where the folder holds 20 presets on disk | The folder |
| PMDG 777-300ER | Its livery, 1 item, where the folder holds 1 preset | The folder |
| A2A Aerostar 600 | Its livery, 1 item, where the folder holds 1 preset | The folder |
| Black Square Baron 58P | Its livery's texture folder, 1 item, `bksq-aircraft-baronpropress/texture.N513LW/`. It isn't built the modular way, and for such an aircraft the folder is all there is | The folder |

The three loads of the C172 that day each reported exactly the path its picture names, and no picture named a wrong preset. But which aircraft's pictures name a preset turns on where its developer put a file, so nothing makes it hold for the next aircraft. The presets on disk were read in each package's `SimObjects\Airplanes\<folder>\presets\`.

## When the sim names a preset

On each load, the sim reports the loaded aircraft's path, and Dual Input's core logs it with its title and livery (`src/platform/sim-service/src/aircraft.rs`). On 2026-11-26 the core's aircraft changed at each load, and never while the selection on the world map did.

## Where to check

p06's reads are in `experiments/areas/profiles/results/`, all named `p06-aircraft-store-2026-11-26-*`: the PC-6 at the world map and in its flight in the two `.json` files, the C172 in `12-12-35`, the PC-6's configuration page in `12-31-07`, and the other six aircraft in `12-34-53` (Baron) to `12-42-25` (Aerostar). The core's log of the loads is `experiments/areas/aircraft/results/2026-11-26-c172-and-pc-6-loads.txt`.
