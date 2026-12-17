---
title: Does SimConnect list an input event's presets?
about: [sim/input-events, sim/simconnect]
date: 2026-09-03
evidence: measured
seen_on: ["MSFS 2024, version not recorded"]
---

No. SimConnect, the sim's interface for outside programs, lists an aircraft's [input events](../../parts/sim/input-events.md), the names of its own controls, but not their presets, the operations that act on them. The Baron 58P's battery switch is listed as `ELECTRICAL_BATTERY_1`, while the preset that flips it, `ELECTRICAL_Battery_1_Toggle`, isn't.

## What the lists held

The list comes from `SimConnect_EnumerateInputEvents`, which gives each input event's name and a hash, the number every other input event call takes. On MSFS 2024:

| Aircraft | Listed | Presets looked for | Measured |
| --- | --- | --- | --- |
| Baron 58P | `SAFETY_ELT_1` | Its `_ON` and `_Set` were missing, though both worked in calculator code, the sim's own scripting language | 2026-08-29 |
| Synaptic A220 | 464 input events, such as `AIRLINER_FCU_CHRONO_2` | None of the `_Push` names that the sim's Behaviors window shows, such as `AIRLINER_FCU_CHRONO_2_Push` | 2026-09-03 |

Both were measured with fsc-editor, our earlier tool for writing profiles.

An Asobo developer said on the SDK forum in 2023, about MSFS 2020, that leaving presets out was by design "for this first iteration".

## Reading a listed name

- **An ending doesn't prove a name is a preset.** The A2A PA-24's list of 318 has names such as `PARKING_BRAKE_TOGGLE` and `PRIMER_PUSH`. At least one of its names, `SWITCH_BATTERY_MASTER_2STATES`, matches a name the aircraft's templates build for a preset, in capitals. Which rule an aircraft's names follow is unknown.
- **Names come in capitals**, whatever the aircraft's files use, as we saw on the 58P's 127 on 2026-11-09. Dual Input's SimConnect client therefore ignores case when it looks a name up (`src/engines/sim-client/src/client.rs`).

## What it means for Dual Input

`SimConnect_SetInputEvent` takes a hash and a value, never a name, and the list is the only source of hashes, so Dual Input can't call an unlisted preset through SimConnect. It reads input events through SimConnect and calls presets from its own module inside the sim, as [calculator code](../decisions/why-do-events-and-presets-go-as-calculator-code.md).

Calculator code gives no error for a name the aircraft doesn't have, so a misspelled preset silently does nothing.
