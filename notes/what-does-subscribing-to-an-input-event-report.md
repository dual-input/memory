---
title: Subscribing to an input event reports nothing until its value changes, so its value has to be read once at the start
kind: finding
about: [sim/input-events, sim/simconnect]
date: 2026-10-09
evidence: measured
seen_on: ["MSFS 2024, version not recorded"]
---

`SimConnect_GetInputEvent` gives the value as it stands, and our Rust client read one in a flight on 2026-10-09.
That the subscription stays silent until a change was found in fsc-editor.

SimConnect lists input events in capitals, as `ELECTRICAL_BATTERY_1`, while an aircraft's files spell them `ELECTRICAL_Battery_1` (measured on MSFS 2024, 2026-11-09, on the 58P's 127).
A match that respects case finds almost none of them, so ours doesn't.
