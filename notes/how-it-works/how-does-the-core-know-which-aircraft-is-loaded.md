---
title: How does the core know which aircraft is loaded?
about: [architecture/core/sim-connection, sim/packages]
date: 2026-11-01
code: [src/engines/sim-awareness/src/lib.rs, src/platform/sim-service/src/aircraft.rs, src/platform/sim-service/src/awareness.rs, src/engines/messages/src/sim.rs]
---

From the path of the aircraft's `aircraft.cfg` file, which the sim reports each time it loads an aircraft. The path names the aircraft's folder and its preset, the variant picked in the sim. The core, the Dual Input program on each pilot's PC, uses the two together as the aircraft's name: to find its profile, the file that says what syncs in it, and to tell whether a crew member has the same one loaded.

## From the path to a name

The report comes through SimConnect, the sim's interface for outside programs, as the event `AircraftLoaded`. The core puts the path in lowercase, with `/` between its parts, keeps what follows `SimObjects\Airplanes\`, and drops `aircraft.cfg` and a `config` folder from the end:

| Aircraft | Its name | Folder | Preset |
| --- | --- | --- | --- |
| A2A PA-24 | `pa24-250/presets/a2a/pa24-250` | `pa24-250` | `a2a/pa24-250` |
| iniBuilds L-1011, one of its four | `inibuilds-l1011/presets/inibuilds/l1011-500-stair` | `inibuilds-l1011` | `inibuilds/l1011-500-stair` |
| Black Square Baron 58P | `bksq-aircraft-baronpropress` | The whole name | None |

The sim doesn't always spell a path the same way. It reported one load of the A350 twice, 1ms apart, once as a short path in mixed case and once as a full path in lowercase. Cut down like this, both give one name.

A path outside `SimObjects\Airplanes\` names no aircraft.

## Which load counts

The sim loads aircraft outside a flight too: the main menu loads the one it has selected. So the core keeps two:

- **`aircraft`, the flight's.** The last one reported while [a flight was loading](how-does-the-core-know-what-the-sim-is-doing.md#the-stages). Profiles and the session go by this one.
- **`selected`, the last one reported at any time,** the menu's own included. The EFB app, Dual Input's app on the sim's tablet, names it before any flight.

A core that finds the sim already in a flight missed the report, so it asks SimConnect for the current one as it connects.

An aircraft switched in the middle of a flight, with the Aircraft Selector in the sim's Developer Mode, isn't supported. The core goes on with the flight's.

## Why not the aircraft's title

The sim also gives each aircraft a title, such as "L1011-500 Cabin w/ Lounge", and it would tell the L-1011's presets apart. But in an aircraft built the older, MSFS 2020 way, each livery has a title of its own. A profile would have to list every one of them, including those of liveries a pilot adds later. Folder and preset stay the same whatever the livery ([how a profile names them](../decisions/why-does-a-variant-name-a-folder-or-a-preset.md)).

The title is still the name a pilot knows, so the core reads it to name the aircraft to the crew.

## What else it reads

| What | From | When |
| --- | --- | --- |
| Title and livery | The sim, `A:TITLE` and `A:LIVERY NAME` | Each time a flight reaches Ready to fly, or is found already flying |
| Tail number | The sim, `A:ATC ID` | Then too, and whenever `selected` changes. Whether the sim gives it at the menu hasn't been measured |
| Maker and model | The aircraft's `aircraft.cfg` on disk, `ui_manufacturer` and `ui_type` | Whenever `selected` changes |
| The package, where it's installed, and its version | The sim's packages folders, and `package_version` in the package's `manifest.json` | Only during a session: at each load, and as the session starts with an aircraft loaded |

An aircraft can leave some of these empty. The Baron 58P gives no livery name, and `aircraft.cfg` can hold a code for a translated name (`TT:...`) instead of the maker's or model's, which the core skips.

## Finding the package

A [package](../../parts/sim/packages.md) is the folder an add-on is installed as, and its name isn't the aircraft's: the Baron's folder is in the package `bksq-aircraft-baronpro`.

1. The core reads the sim's `UserCfg.opt`, Steam's and the Microsoft Store's, for the line that names the packages folder.
2. It looks there for a package that holds the aircraft's folder.
3. If several do, it takes the one the sim prefers: `Community2024`, then `Community`, then `Official2024` and `Official2020`.

The package's name, place, and version go to the crew for [the match check](what-does-the-match-check-compare.md), which compares the pilots' setups. Its full path stays on this PC, since it can name the pilot's home folder. The feature that draws the crew's figures uses it [to find the aircraft's 3D model](how-does-dual-input-find-an-aircrafts-model-files.md), and the extension that profiles are written in is given it too.

## What's unknown for a streamed aircraft

An aircraft the sim streams keeps no folder on disk that Dual Input can read. So the search finds nothing, and that's how the core knows it's streamed. Its package, [version](../findings/can-an-aircrafts-version-be-read.md), maker, and model stay unknown. Its name still comes from the path, and its title, livery, and tail from the sim, so its profile loads as usual.

An aircraft also counts as streamed if no `UserCfg.opt` names a packages folder.

## Who holds it

The aircraft's name is part of [what the core knows of the sim](how-does-the-core-know-what-the-sim-is-doing.md#what-a-feature-hears). The rest is in the sim service, the core's crate for the sim, which raises `AircraftChanged` when the flight's facts change, the search's result included. A feature reads them with `aircraft_facts()`, and `find_package(folder)` asks whether any package on disk holds a given folder, answered by `PackageFound`.

We decided on 2026-10-18 to give all of this one owner. Until then, in the design, the match check searched for the package, and the figures would have had to wait for the check to learn the folder.

## In the code

- `aircraft` in `src/engines/sim-awareness/src/lib.rs` turns the path into the name, with its tests below it.
- `src/platform/sim-service/src/aircraft.rs` has the reads and the search. `ROOTS` is the order of the folders, and `USER_CFGS` the two places of `UserCfg.opt`, which the development setting `sim.user-cfg` can replace.
- `Aircraft`, `AircraftFacts`, and `NamedAircraft` are in `src/engines/messages/src/sim.rs`.

## History

- 2026-11-01: The core kept only a flight's aircraft, and read no tail, maker, or model. The EFB app's first page now names the aircraft before a flight.
