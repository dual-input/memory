---
title: "A WASM module fires an `H:` event with calculator code, which reaches every panel, while the SDK's own call fails"
kind: finding
about: [sim/html-events, sim/calculator-code]
date: 2026-11-10
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, inibuilds-aircraft-a350]
code: [experiments/areas/sync/p30-h-events/]
---

In the A350, with a listener in each of its 18 cockpit panels:

| How | Result |
| --- | --- |
| `fsEventsHEventCall`, four ways: with no values, an empty list, one number, and the name registered with its `H:` | `FS_EVENTS_ERROR_FAIL` each time, and no panel heard it |
| `execute_calculator_code("(>H:NAME)")` | Returned 1, and all 18 panels heard it |

The L-1011's flight engineer acted on an event fired the second way 132ms after the switch's write.

We don't know whether the call is broken in this version of the sim.
It may work with a `Vec3d`, the one type the SDK's example passes, with a string, or from a gauge's module rather than a standalone one.
