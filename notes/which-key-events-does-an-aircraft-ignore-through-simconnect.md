---
title: "The C172's covers ignore `K:COVER_SET` from SimConnect and take it from calculator code, and the 58P takes its events either way"
kind: finding
about: [sim/key-events, sim/simconnect, aircraft/c172, aircraft/baron-58p]
date: 2026-11-27
evidence: measured
seen_on: ["MSFS 2024, version not recorded", bksq-aircraft-baronpro 0.1.1]
code: [experiments/areas/profiles/p07-cover-set.mjs, experiments/areas/profiles/p08-baron-index-keys.mjs]
---

**C172:** `K:COVER_SET` sent through SimConnect's `_EX1` left the pitot and static port covers where they were.
A listener heard the event with the same values both ways, and the covers moved only for calculator code.

**58P:** 7 breakers with two-value events and 7 switches with one-value events each flipped and flipped back, both ways.

So it's one event in one aircraft.
Nobody has looked for others, since [everything a profile writes goes as calculator code](why-do-events-and-presets-go-as-calculator-code.md).

Calculator code puts a count in front of an event with more than one value, as `1 2 (>K:2:COVER_SET)`.
SimConnect refuses a name with the count in it (`NAME_UNRECOGNIZED`).
