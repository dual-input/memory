---
title: What do the fuel and payload modules sync?
about: [profiles/modules, aircraft/c172]
date: 2026-12-08
code: [tools/test-profiles/modules/fuel.yaml, tools/test-profiles/modules/payload.yaml]
---

The level of every fuel tank the sim can name, 31 in all, and the weight of payload stations 1 to 50, with every entry owned by the pilot flying. They're two [modules](../../parts/profiles/modules.md), files of entries any profile can import, written for the sim's own fuel and weight variables, so they fit any aircraft that keeps its fuel and payload there. Both have `maker: none`, since they sync the sim's own systems.

## The tanks

The sim has two fuel systems, and an aircraft uses one of them:

- **The older system's 11 named tanks**, each read as `FUEL TANK <name> LEVEL`: center, center 2, center 3, left and right main, left and right aux, left and right tip, and external 1 and 2. Their entries are `fuel_center` to `fuel_external_2`.
- **The newer system's numbered tanks**, read as `FUELSYSTEM TANK LEVEL:1` to `:20`, the entries `fuel_tank_1` to `fuel_tank_20`. An aircraft on the newer system numbers its own tanks from 1, and the sim's docs give no limit, so 20 is our choice.

Each is read and written in `Percent Over 100`, the tank's fill as a fraction from 0 to 1. The modules sync the level rather than the quantity, since in the C172 the level counted 1.5 gal per tank that the quantity left out, most likely the unusable fuel. The level carries all of it.

In an aircraft on the newer system, a numbered tank and its named twin read the same tank: in the C172, `FUELSYSTEM TANK LEVEL:1` is the left main. So a change there goes out twice, once from each entry, and lands as one value. Whether every such aircraft maps its tanks one to one, as the C172 does, is unverified.

## The stations

Each station's weight is read and written as `PAYLOAD STATION WEIGHT:<n>` in pounds, the entries `payload_station_1` to `payload_station_50`. An aircraft declares its own number of stations, and 50 is the PMDG 777-300ER's declared maximum, of which it uses 35.

A tank or a station that an aircraft doesn't have reads 0 and never changes, so its entry sends nothing. That's why one module fits every aircraft, with no list of tanks or stations per aircraft.

## Why a tank takes its tolerance

Each tank's entry has `tolerance: 0.002`, and the stations have none. A tank that's burning changes at every reading, and without a [tolerance](how-does-a-tolerance-work.md) it would send a change to the other cockpits all flight. With one, a tank's level counts as changed only once it has moved by 0.2% of the tank.

Because the level is a fraction of the tank, that paces sending by the burn's share of the tank, not by the tank's size:

| Tank | Burn | 0.2% of the tank | Sent about every |
| --- | --- | --- | --- |
| A C172's main, 28 gal | 4 gal/h | 0.056 gal | 50s |
| An airliner's, 40,000 kg | 3,000 kg/h | 80 kg | 95s |

The pilot flying owns every entry of both modules. A following PC's own burn moves its tanks too, and once that counts as a change, [it's put back](../decisions/why-is-a-following-pilots-change-put-back.md) to the crew's value, as the C172's gyro drift is. A station's weight moves only when someone loads the aircraft, so it needs no tolerance.

## What we measured in the C172

On 2026-12-02, in the C172 Classic with its passengers, on the ground with the engine off in MSFS 2024, we read the variables in the sim's inspector and wrote each entry with Run, the profile extension's command that tries one entry in the sim.

| What | Result |
| --- | --- |
| The tanks before any write | Left and right main 12.9 gal each, read the same by `FUEL TANK … MAIN` and `FUELSYSTEM TANK QUANTITY:1` and `:2`. The center tank, empty with 1.6 gal of capacity, was the newer system's third. The other 8 named tanks had a capacity of 0 |
| `fuel_left_main` set to 0.6 | Both variables read 15.3 gal, and the total weight rose 14.4 lb. It held 3s later |
| `fuel_tank_1` set to 0.6 | The named left main's level read 0.6 too. `FUELSYSTEM TANK LEVEL:4` read 0 |
| `payload_station_3` set to 150 lb | The total weight rose 150 lb and the center of gravity moved with it. It held 3s later |
| `PAYLOAD STATION COUNT` | 6: pilot, copilot, two passengers, and two baggage areas. A station past it read 0 |

Each write was put back afterwards, and the tank read 12.9 gal again. These were writes on one PC. The record has no flight where a burn synced between two.

The readings are in `experiments/areas/profiles/results/2026-12-02-c172-fuel-and-payload.txt`, with the 777's after them.

## Which aircraft leave a module out

An aircraft that writes the sim's tanks from its own fuel model takes no fuel from the module, since the aircraft puts its own level back. The PMDG 777 does this every frame, as [can a program set the 777's fuel and payload?](../findings/can-a-program-set-the-777s-fuel-and-payload.md) found. Its profile has to leave the fuel module out, and its pilots have to load the same fuel and zero fuel weight. Syncing fuel through such an aircraft's own model isn't built yet.

The payload stations can be overwritten the same way by an aircraft whose tablet or loadsheet writes them itself, though the 777's held.

So each module's comment asks the author to Run one tank's or station's entry before importing it, and to check that its value stays. A write that never lands on a following PC is dropped without a word, as [how is a write checked?](how-is-a-write-checked.md) explains, so nobody would be told otherwise.

The C172's profile imports both modules for every variant. Dual Input's test copy of the Baron 58P's profile imports neither, and the record doesn't say why.

## History

- 2026-12-08: A module had no `maker`, so neither module said it syncs the sim's own systems with `maker: none`.
- 2026-12-02: The fuel module held only the 11 named tanks, and the payload module stations 1 to 15, as the modules of FS Copilot, an earlier shared-cockpit program, do. That same day we found the newer fuel system's numbered tanks, and that an aircraft can declare up to 50 stations.
