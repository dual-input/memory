---
title: Load the host's flight on every PC
about: [session, sim/loading]
date: 2026-10-03
type: feature
status: dropped
---

Dual Input would load the flight of the pilot who hosts on every crew member's PC, with its aircraft, gate, and cockpit. The sim has a call that loads a flight from a file, `SimConnect_FlightLoad`, and it does load one. We dropped the idea because the sim crashed on 5 of about 30 such loads, and later on one more in a newer version of the sim ([can a program load a flight with nobody at the sim?](../findings/can-a-program-load-a-flight-with-nobody-at-the-sim.md)).

A crashed sim is the worst thing that can happen to a pilot, and the step this would save them isn't worth it. We also don't know what such a load does to a sim that has been flying for an hour.

**Join took its place.** It fills in the sim's world map with the pilot flying's aircraft, livery, and spot, and can start the flight too ([how does Join set up a joiner's flight?](../how-it-works/how-does-join-set-up-a-joiners-flight.md)). Dual Input then puts the aircraft exactly where the pilot flying's is, and a [catch-up](../how-it-works/how-does-a-catch-up-run.md) sets the cockpit. Join works only at the world map, and [joining from any page](join-from-any-page-and-rejoin-after-a-crash.md) is an idea we've kept.

We'd look again if a version of the sim took such loads without crashing.

## History

- 2026-10-03: It was to be in the first version. Dropped, since the sim crashed on 5 of about 30 such loads.
