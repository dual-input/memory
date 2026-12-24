---
title: What does the sim send through a flight load?
about: [sim/loading, sim/simconnect]
date: 2026-10-21
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999]
code: [experiments/areas/core/p05-leaving-a-flight.mjs, experiments/areas/sync/p01-guided-load.mjs, experiments/areas/architecture/p08-flight.mjs, src/engines/sim-awareness/src/lib.rs]
---

Four signals mark a load, in this order: `FlightLoaded` within about 2 seconds of the pilot clicking Fly, `AircraftLoaded` usually 6 to 8 seconds later, `RTC_START` when the flight is ready, and `RTC_END` when the pilot clicks Ready to fly. Three others mislead. `AircraftLoaded` also comes in the main menu, the `Sim` state reads 1 there and through most of a load, and `FLIGHT_END` comes on a restart too, when the pilot isn't leaving.

A program outside the sim hears these through [SimConnect](../../parts/sim/simconnect.md), the sim's interface for such programs. `FlightLoaded`, `AircraftLoaded`, `Sim`, and `Pause_EX1` are its system events. The names in capitals are its flow events, and their full names start with `SIMCONNECT_FLOW_EVENT_`.

## From the main menu to flying

Two loads from the world map, in seconds after `FlightLoaded`:

| What comes | Baron 58P, 2026-10-05 | L-1011, 2026-10-21 |
| --- | --- | --- |
| `Sim` 0, with `SimStop` | Just before | Not recorded |
| `FLT_LOAD` and `FLT_LOADED`, twice, then `TELEPORT_START` and `TELEPORT_DONE` | 0.1 | 0.1 |
| `Pause_EX1` 0, which is unpaused | 0.8 | Before the load, in the menu |
| `Sim` 1, with `SimStart` | 1.0 | Not recorded |
| `AircraftLoaded` | 6.6 | 7.6 |
| `FLIGHT_START`, `FLT_LOAD` and `FLT_LOADED` again, and `RTC_START` | 17.8 | 20.4 |
| `RTC_END` | 20.4 | 21.5 |

`RTC_END` waits for the pilot. In one flight it came 57.7 seconds after `RTC_START`. `AircraftLoaded` can be much later than here: 52.9 seconds after `FlightLoaded` for the iniBuilds A350.

## On a restart or a reload

A Restart from the pause menu, and two flights loaded again from inside the flight, on 2026-10-05, in seconds after `FlightLoaded`:

| What comes | Baron 58P, Restart | A350, reload | 777, reload |
| --- | --- | --- | --- |
| `Sim` 0 | Just before | Just before | Just before |
| `FLIGHT_END`, then `FLT_LOAD` and `FLT_LOADED` once, and the `TELEPORT` pair | 0.1 | 0.1 | Under 0.1 |
| `Sim` 1 | 5.5 | 3.0 | 1.0 |
| `AircraftLoaded` | 11.4 | 52.9 | 6.5 |
| `RTC_START` | 12.4 | 66.0 | 14.0 |
| `RTC_END` | 13.5 | 67.2 | 19.0 |

So the new flight's `FlightLoaded` comes first and the old one's `FLIGHT_END` after it, by 72ms for the Baron and 50ms for the A350.

## On leaving a flight

The pilot ended the L-1011's flight from the pause menu on 2026-10-21, then picked another version of it in the main menu. In seconds after the pause menu opened:

| When | What came |
| --- | --- |
| 0 | `Pause_EX1` 8 |
| 2.9 | `FLIGHT_END` |
| 10.9 | The menu's own `hangar.flt`: the `TELEPORT` pair and `FLT_LOAD`, each twice |
| 18.2 | `AircraftLoaded`, for the version picked in the menu, and `Pause_EX1` 0 |
| 28.5 | `FlightLoaded`, for the next flight |

`BACK_TO_MAIN_MENU` never came, though its name promises it. We've seen it once, on 2026-10-08, together with `FLIGHT_END`, [4 seconds after the prompt to leave](does-a-pages-websocket-close-when-the-page-goes.md). In six other leavings it didn't come: three by the pause menu's End flight on 2026-10-21, one on 2026-10-05, and two on 2026-12-17.

## The signals that mislead

- **`AircraftLoaded` in the menu.** The main menu loads the aircraft selected there, and says so with the same signal. Of the three that one program heard around a PA-24's load on 2026-10-09, two came in the menu, 49 and 16 seconds before `FlightLoaded`. A load can also bring two, [when it ends with no aircraft](what-does-a-load-with-no-aircraft-look-like.md).
- **The `Sim` state.** The SDK describes it as 1 while the pilot is in control of the aircraft. It read 1 in the main menu 15 seconds before a load, and 1 again a second into that load, 17 seconds before `RTC_START`. It's 0 only for 1 to 6 seconds around `FlightLoaded`, so it tells neither the menu nor the loading screen from a flight.
- **`FLIGHT_END`.** It means the pilot left only when no load has begun. On a restart or a reload it comes just after `FlightLoaded`.
- **`FLT_LOAD`.** It comes three times in one load from the menu, and in the menu itself for `hangar.flt`. When a flight starts on a runway, one more comes at `RTC_END`.
- **`Pause_EX1`.** It flips between 1 and 0 in quick bursts while some aircraft load: the PA-24, A220, A350, and 777 did it.

## What to go by

- **A load begins** at `FlightLoaded`.
- **The aircraft** is the last `AircraftLoaded` between `FlightLoaded` and `RTC_START`.
- **The flight is ready** at `RTC_START`, and **the pilot is flying** from `RTC_END`.
- **The pilot left the flight** when `FLIGHT_END` comes with no load under way. Don't wait for `BACK_TO_MAIN_MENU`.

A program that connects when the sim is already running has missed all of these. `SimConnect_RequestSystemState` with `AircraftLoaded` still gives it the aircraft, but we found nothing in SimConnect that tells the menu from a flight.

Dual Input's core goes by these rules, and [how it knows what the sim is doing](../how-it-works/how-does-the-core-know-what-the-sim-is-doing.md) has the rest.

## What isn't known

- **What decides whether `BACK_TO_MAIN_MENU` comes.** Running `p05-leaving-a-flight.mjs` and leaving by each way the pause menu offers would settle it.
- **Flights not set up on the world map,** such as career flights and landing challenges. We've recorded none. The same probe, left running through one of each, would show their signals.
- **Whether `FlightLoaded` always comes before `FLIGHT_END` on a restart.** It did in all three above, but by less than 0.1 seconds. A few more restarts with the same probe, in other aircraft, would tell how far to trust it.

## Where to check

- **The L-1011, and leaving:** `experiments/areas/core/results/p05-leaving-a-flight-2026-10-21.txt`. The same day's other End flights are in `experiments/areas/core/results/2026-10-21-stage-4-session.txt`.
- **The Baron and its Restart:** `p01-guided-load-2026-10-05-17-29-24` in `experiments/areas/sync/results/`, loads 1 and 3. There the times count from the click on Fly.
- **The A350, 777, and PA-24:** `p01-guided-load-2026-10-05-16-54-34` in the same folder. Its `.ndjson` has the times to the millisecond.
- **The menu's `AircraftLoaded`:** `experiments/areas/architecture/results/p08-flight-2026-10-09-17-12-31.ndjson`.
- **The runway:** `experiments/areas/aircraft/results/run-a2a-pa24-comanche-2026-10-01-18-12-09.txt`, a load asked for [by a program](can-a-program-load-a-flight-with-nobody-at-the-sim.md).
- **Leaving on 2026-12-17:** `experiments/areas/avatars/results/p48-joiner-place-2026-12-17-17-48-41.txt`.

What a pilot sees meanwhile, and what comes after `RTC_END`, is under [loading](../../parts/sim/loading.md).
