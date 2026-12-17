---
title: How long does an aircraft restore its switches?
about: [sim/loading]
date: 2026-10-05
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1, fnx-aircraft-320 2.4.0.4720]
code: [experiments/areas/sync/p01-guided-load.mjs, experiments/areas/sync/p01-markers.mjs]
---

Up to about 12 seconds after the pilot clicks Ready to fly, the button that ends the sim's loading. That was the slowest of the six aircraft we measured. The other five were done within 7 seconds.

Many aircraft move their own switches after loading, often to put them back as they were last left. Dual Input can't tell such a move from a pilot's, so it has to wait until they stop.

The sim can do the restoring. An aircraft can list its own `L:` variables under `[LocalVars]` in its `systems.cfg`. The sim saves them to a `state.cfg` file when a flight ends, and sets them again the next time the aircraft is used ([SDK documentation](https://docs.flightsimulator.com/msfs2024/retail/content-configuration/cfg-files/systems.cfg/)). The Baron lists 40. The list shows which variables may move by themselves after a load, but an aircraft's own code can restore more. We haven't tested this, and [developers have reported](https://devsupport.flightsimulator.com/t/persistent-local-vars-localvars-in-system-cfg-not-working-on-msfs2024/17492) that it fails on some MSFS 2024 builds (unverified).

## What was measured

On 2026-10-05, in MSFS 2024, each aircraft was loaded parked and left untouched for 2 minutes. The test read a list of standard switches and settings every frame, and followed a few of each aircraft's own:

| Aircraft | Last change after Ready to fly | What changed last |
| --- | --- | --- |
| A2A PA-24 | 1.6s | A radio frequency |
| PMDG 777-300ER | 2.9s | Lights, parking brake, avionics master |
| Synaptic A220 | 3.5s | Lights, flaps handle, radio, transponder |
| iniBuilds A350 | 4.4s | Battery and avionics master |
| Black Square Baron 58P, four loads | 1.9s to 6.4s | The parking brake, and after a restart its control locks too |
| Fenix A320 | 12.1s | The battery, 5 times from 8.5s on, then a variable for its panel state |

## What changed later

The test also recorded every `L:` variable, the kind an aircraft defines for itself. After 30 seconds, most of what still moved was cosmetic, such as timers for blinking lights.

The exception was the Fenix. Its ground power and four door locks flipped 10 to 22 seconds after Ready to fly, then flipped back at 46 to 54 seconds.

## What it shows

- **Count from Ready to fly, not from Fly,** the button that starts loading. The two were 14 to 20 seconds apart on the other loads in the table, but the A350's took 67, and its switches changed after that. For more than 50 of those seconds they sat still behind the loading screen, so the aircraft looked finished when it wasn't. If a flight loads twice, the click on the last load counts.
- **Don't wait for quiet instead.** A pause isn't the end. On 2026-08-24, after an A2A aircraft loaded cold, a check that waited for new variable names to stop appearing ended at 3,963, and the sim's list later reached 5,343.
- **30 seconds is enough for the switches listed.** Dual Input treats an aircraft as [settled](../how-it-works/when-does-an-aircraft-count-as-settled.md) after that long. [Why does settling take 30 seconds?](../decisions/why-does-settling-take-30-seconds.md) explains the choice.
- **It isn't enough for everything.** If a profile synced the Fenix's ground power or door locks, their late flip would look like a pilot's change.

## What isn't known

- **Other aircraft.** The Cessna 172, L-1011, and Bonanza weren't in this test.
- **How much the time varies.** Only the Baron was measured more than once. The Fenix was loaded twice, but the first recording started too late to use.
- **Flights that start in the air** or with the engines running. Every load in the table was parked. In an earlier one, a Baron with its engines running, the cabin temperature setting changed more than a minute after Ready to fly, and we don't know why.

## Where to check

The reports are in `experiments/areas/sync/results/`, named `p01-guided-load-2026-10-05-*`. The Fenix's numbers come from the one ending in `17-50-58`, and the one ending in `16-45-26` is the Baron with its engines running. The two `p01-markers-*` files beside them time the other loads by the sim's own signals: `FlightLoaded` for Fly and `RTC_END` for Ready to fly.

Some loads in that test had to be repeated because [the sim left out the aircraft](what-does-a-load-with-no-aircraft-look-like.md).
