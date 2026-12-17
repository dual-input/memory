---
title: Why does fsVarsBVarCall jam an input event?
about: [sim/input-events, sim/calculator-code, aircraft/baron-58p]
date: 2026-11-17
evidence: measured
seen_on: ["MSFS 2024, version not recorded", bksq-aircraft-baronpro 0.1.1]
code: [experiments/areas/sync/p32-presets/]
---

We don't know why, only that it does. `fsVarsBVarCall` is the sim SDK's function for calling an [input event's](../../parts/sim/input-events.md) preset, an operation on one of the aircraft's controls, from a module inside the sim. Called with a value, it sets the control once, and then nothing moves that control until the flight is loaded again.

Dual Input doesn't use the function. Its module calls every preset as [calculator code](../decisions/why-do-events-and-presets-go-as-calculator-code.md), the sim's own scripting language, such as `90 (>B:INSTRUMENT_Heading_Bug_Set)`.

## What was measured

On 2026-11-17, in the Black Square Baron 58P (package version 0.1.1) on MSFS 2024, a probe called presets from our module and from a cockpit panel's JavaScript. After each preset's first `fsVarsBVarCall`:

| Preset | That first call | Later calls that moved the control |
| --- | --- | --- |
| `INSTRUMENT_Heading_Bug_Set` | Landed | 0 of 25 |
| `INSTRUMENT_Altimeter_1_Set` | Landed | 0 of 5 |
| `PASSENGER_Cabin_Heat_2_Set` | Landed | 0 of 5 |
| `INSTRUMENT_Altimeter_2_Set` | Landed | 0 of 3 |

- **The jam blocks every caller.** The later calls came from our module and from the panel, and on the second altimeter from calculator code too. The pilot also found the heading bug's own knob stuck in the cockpit.
- **The function reports no error.** In a session earlier that day it returned 0 for every call, including those that did nothing.
- **Loading the flight again clears it.**

## What it shows

The fault comes with the function, not with the presets or with calling them from a module. With no `fsVarsBVarCall` before them, calculator code from our module landed 8 of 8 values on the heading bug. On another cabin heat handle, 8 of 8 landed with module and panel calls mixed. A panel's calls alone set the first altimeter to all 4 values within its range.

It also explains a fault in the first flight with friends, when Dual Input still used the function: the host's heading bug took its first value and none of the 39 after it, which [made the 58P drift after a handover](what-made-the-58p-drift-after-a-handover.md).

## What isn't known

- Whether it happens in other aircraft: only the 58P was tested.
- Whether a call without a value can jam too. It probably doesn't: `ELECTRICAL_Battery_1_Toggle` moved the battery switch that way in 101ms and 133ms, and in the first flight with friends all 3 of Dual Input's writes to the host's battery switch landed. Nobody has tested it directly.

The probe is `experiments/areas/sync/p32-presets/check.ts`, and its two reports are in `experiments/areas/sync/results/`, named `p32-presets-2026-11-17-*`.

## History

- 2026-11-17: A preset called from a WASM module was thought to take only its first value whatever call was used. The test had called `fsVarsBVarCall` first, which had jammed the control before calculator code had its turn.
