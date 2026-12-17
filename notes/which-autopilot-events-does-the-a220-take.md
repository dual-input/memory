---
title: The A220 ignores the sim's stock autopilot events, so its targets sync through its own flight control panel
kind: finding
about: [aircraft/a220, sim/key-events]
date: 2026-10-05
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, synaptic-aircraft-a220]
code: [experiments/areas/sync/p02-stepped-writes.mjs]
---

Powered, at a gate, through SimConnect:

- `K:HEADING_BUG_SET`, `K:AP_SPD_VAR_SET`, and `K:HEADING_BUG_INC` moved nothing.
- `K:AP_VS_VAR_SET_ENGLISH` changed the stock target, which was back at 0 within 2 frames.

A community profile for FS Copilot sent the same event as calculator code, and says a burst of them collapses into one change (unverified).
So the route may matter here, as it does for [the C172's covers](which-key-events-does-an-aircraft-ignore-through-simconnect.md).
