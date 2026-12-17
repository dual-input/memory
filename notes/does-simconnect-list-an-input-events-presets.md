---
title: SimConnect's list of input events has none of their presets, so a preset can't be called through it
kind: finding
about: [sim/input-events, sim/simconnect]
date: 2026-09-03
evidence: measured
seen_on: ["MSFS 2024, version not recorded"]
---

`SimConnect_SetInputEvent` takes a hash, and `SimConnect_EnumerateInputEvents` is the only place to get one.

- On the 58P the list held `SAFETY_ELT_1`, and neither its `_ON` nor its `_Set`, though both work in calculator code (2026-08-29).
- On the A220 it held none of the `_Push` names its Behaviors window shows (2026-09-03).
- Setting the bare name does nothing on the 58P: `1 (>B:ELECTRICAL_Battery_1)` left the battery off, and `(>B:ELECTRICAL_Battery_1_Toggle)` turned it on.

All three were measured in fsc-editor.
