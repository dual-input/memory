---
title: "The L-1011's fuel pumps need both their switch and `H:FUEL`, since the flight engineer acts only on the event"
kind: finding
about: [aircraft/l-1011]
date: 2026-11-10
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, inibuilds-aircraft-l1011 1.0.8]
---

A click flips `L:SWITCH_FUEL_PUMP_1_1` and fires `H:FUEL`.
Written alone, the switch moved and read back right in 66ms, and the pump stayed as it was.
With `H:FUEL` after it, the flight engineer acted 132ms after the switch's write.

So the profile takes a write function that does both.
It's the clearest case of a write that [passes our check](how-is-a-write-checked.md) and still doesn't work.
