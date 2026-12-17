---
title: A load that leaves the pilot with no aircraft sends two AircraftLoaded events, where a good one sends one
kind: finding
about: [sim/loading, sim/simconnect]
date: 2026-10-05
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999]
code: [experiments/areas/sync/p01-guided-load.mjs]
---

4 of 15 loads from the world map ended in a flight with no aircraft, and the pilot loaded again.
Each had two `AircraftLoaded` events, 1.0s to 2.0s and 6.4s to 14.3s after `FlightLoaded`, and hardly any new `L:` names.
The 11 good loads had one.

Dual Input doesn't look for it, since an empty cockpit says so louder than a message would (user, 2026-10-05).

The sim's list of `L:` names only grows.
It held 6,792 at the start of the run and 15,538 after six aircraft, and keeps a name until the sim restarts, so a name in the list doesn't mean the loaded aircraft has it.
