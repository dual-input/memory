---
title: Which seats does the sim list for an aircraft?
about: [sim/seats, aircraft/baron-58p]
date: 2026-11-20
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, Baron 58P 0.1.1, Phenom 300E 1.0.24 and 1.0.40, A380 1.0.0, PA-24 2.1.3]
code: [tools/profile-author/src/seats.rs]
---

The seats its own files define, and no others: the sim makes a [seat object](../../parts/sim/seats.md) for each seat in the aircraft's navigation graph, the file that says where a pilot's character can walk and sit, or in the graphs of its seat parts. So the [Baron 58P](../../parts/aircraft/baron-58p.md), whose graph has only the pilot's seat, lists only that one, and seat objects alone can't tell Dual Input where the other pilot sits.

This holds for aircraft whose files are partly encrypted too, so a figure can sit in the right seat of an aircraft whose cockpit model Dual Input can't read, though without the model its hands can't reach for the controls.

## What the sim listed

We loaded each aircraft and asked SimConnect for every object within 50m, on 2026-10-03. In all three, the pilot's avatar sat exactly on the pilot's seat object.

| Aircraft | Seat objects | Where, from the aircraft's reference point |
| --- | --- | --- |
| Black Square Baron 58P, `bksq-aircraft-baronpro` 0.1.1 | `SEAT_DEFAULT_Pilot` | 0.06m behind, 0.28m left, 0.13m up |
| FSReborn Phenom 300E, 1.0.24 | `SEAT_FSReborn_Phenom300E_Pilot`, `_Copilot` listed twice at one spot, and 7 of `_Pax` | The pilots' 3.6m ahead and about 0.34m either side; the passengers' between 0.96m behind and 0.78m ahead, 4 facing forward and 3 aft |
| iniBuilds A380, 1.0.0 | `SEAT_INI_A380_PILOT` and `SEAT_INI_A380_COPILOT` | 21.96m ahead, 0.5m either side, 6.32m up |

The Phenom and the A380 are Marketplace packages whose archives are partly encrypted. The A380 listed no passenger seats within 50m, which covers most of its 73m cabin.

## Why it's the navigation graph

- The 58P's copilot's payload station held 160 lb, so an empty seat doesn't explain the missing copilot's seat.
- Each aircraft's `navigation_graph_pilot.cfg` lists its seats. The A2A PA-24 Comanche's has two seat nodes, on the cockpit model's `PILOT_1` and `PILOT_2`, with `interactiveObject = SEAT_DEFAULT_Pilot` and `SEAT_DEFAULT_Copilot`, and the Comanche lists both front seats. The 58P's has one, on `PILOT_0`, with Asobo's `Seat_without_seatbelt` interaction.
- Of the 9 aircraft packages on our development machine with a navigation graph, 7 list both front seats in it: the A2A Aerostar and Comanche, the Fenix A320, the iniBuilds A350 and L-1011, the PMDG 777, and the Synaptic A220. Black Square's Baron and Bonanza, both 0.1.1, list only the pilot's.
- The Phenom 300E's readable archive, `minimal.fsarchive` in version 1.0.40, lists three seat parts under `simobjects\airplaneparts\`, each with a navigation graph: `fsreborn_phenom300e_seat_pilot`, `_seat_copilot`, and `_seat_pax`. Its 10 seat objects are of those three, so SimConnect showed no seat the files lacked. We read this on 2026-11-20, after the listing, which was of 1.0.24; that version is no longer installed.

## Where the other seat comes from

The 58P's cockpit model has both `PILOT_0` and `PILOT_1` nodes, and our figure sat on `PILOT_1`, the right seat, on 2026-10-03. The Aerostar, the Comanche, the Bonanza, and the A220 have `PILOT_` nodes too. The A220's, `PILOT_0` and `PILOT_1`, are in its cockpit's own model, an attachment, `A220_Cockpit_LOD00.gltf` (read in version 1.0.14 on 2026-12-24). A search found none in the other packages, but it read only files whose names say interior or cockpit, so it may have missed theirs (unverified).

So on the 58P, the right seat comes from the profile or from the cockpit model's `PILOT_1`. That's the order `seats` in `tools/profile-author` takes seats in: the profile's own, when it has any for the loaded aircraft, and otherwise each seat object, then each `PILOT_` node no seat object sits on.

## Where to check

p03's output for each aircraft is in `experiments/areas/aircraft/results/`: `p03-seat-objects-2026-10-03-20-46-58.txt` for the 58P, `-20-14-37.txt` for the Phenom, and `-20-17-11.txt` for the A380.

## History

- 2026-11-20: The note said the Phenom 300E's readable files showed only its passenger seat part, so SimConnect listed seats its files didn't. That was read in version 1.0.24. The readable archive of 1.0.40 holds a pilot's, a copilot's, and a passenger seat part, so the seats SimConnect listed are all in its files.
