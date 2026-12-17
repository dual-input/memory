---
title: What does a load with no aircraft look like?
kind: finding
about: [sim/loading, sim/simconnect]
date: 2026-10-05
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999]
code: [experiments/areas/sync/p01-guided-load.mjs]
---

To the pilot, the flight starts but there's no aircraft in it. To a program listening to the sim, it looks almost like a normal load. The one difference we found in the sim's signals is that it says `AircraftLoaded` twice instead of once.

This is a fault that Microsoft Flight Simulator 2024 sometimes has when a flight starts from the world map. Loading again fixed it. We don't know the cause.

## What was measured

On 2026-10-05, while [timing how aircraft restore their switches](how-long-does-an-aircraft-restore-its-switches.md), 4 of 15 loads ended this way. The times count from `FlightLoaded`, the sim's signal that comes when the pilot clicks Fly:

| Aircraft | `AircraftLoaded` in the failed load | In the next try |
| --- | --- | --- |
| A2A PA-24 | 1.0s and 6.5s | 6.3s |
| iniBuilds A350 | 1.6s and 6.5s | 52.9s |
| PMDG 777-300ER | 2.0s and 14.3s | 6.5s |
| Black Square Baron 58P | 1.3s and 6.4s | Not in the same recording |

All 11 loads that worked had one `AircraftLoaded`, between 1.4 and 52.9 seconds after `FlightLoaded`.

The rest looked normal. In all four failed loads, both signals named the right aircraft, and the sim still sent `RTC_END`, its signal that the pilot clicked Ready to fly.

Three of the failed loads were also checked for new `L:` variables, the aircraft's own. They added 0 to 4 names, and their next tries added 1,002 to 1,964.

## What it shows

- **The name of the aircraft proves nothing.** The sim reports it even when the aircraft isn't there.
- **Two signals are a hint, not a proof.** This was one day's testing. The sim also sends `AircraftLoaded` in the main menu, before `FlightLoaded`, and once reported a single A350 load twice, 1ms apart.
- **Few new variables prove nothing either.** The sim keeps the names until it restarts, so an aircraft loaded for the second time adds few or none, even when all is well. The list went from 6,792 names to 15,538 over six aircraft that day, so a name in it doesn't mean the loaded aircraft has it.

## What Dual Input does about it

Nothing, by choice. We decided on 2026-10-05 not to detect it, because an empty cockpit tells the pilot more clearly than a message would. The pilot loads the flight again.

Judging by the code, Dual Input would take such a load for a normal flight, since it follows the same signals (`src/engines/sim-awareness/src/lib.rs`). We haven't tried it in a session.

## Where to check

The recording with all four is `p01-guided-load-2026-10-05-16-54-34.ndjson` in `experiments/areas/sync/results/`. Look for the `system` lines, and the `flow` lines for `RTC_END`.

More on how the sim loads a flight: [loading](../parts/sim/loading.md).
