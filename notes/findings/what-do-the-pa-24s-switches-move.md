---
title: What do the PA-24's switches move?
about: [aircraft/pa-24, sim/input-events, sim/key-events]
date: 2026-10-01
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, a2a-aircraft-pa24 2.1.3]
code: [experiments/areas/aircraft/tests/a2a-pa24-comanche.mjs, experiments/areas/aircraft/run.mjs]
---

It depends on how they're set. Setting the battery switch's input event moved A2A's own variable for the switch, `L:Battery1Switch`, while the sim's own battery switch stayed on. The sim's standard commands for the fuel pump, the avionics master, and the beacon moved the sim's own variables, and the beacon's command moved A2A's too. A control whose input event does nothing of its own, such as the DME switch, didn't move at all.

The [A2A PA-24 Comanche](../../parts/aircraft/pa-24.md) runs much of itself on A2A's own code. A profile, the file that tells Dual Input how to read and set an aircraft's controls, has to read each control where its state really is, and set it in a way the aircraft acts on. A test harness that loads an aircraft and runs tests in it, with nobody at the sim, found these on 2026-10-01, in its one aircraft that day.

## Its input events

An [input event](../../parts/sim/input-events.md) is the name an aircraft gives one of its own controls. With the PA-24 loaded, the sim lists 318. The aircraft's model files declare 223 IDs, as `<InputEvent ID>`, and 153 of them match one of the 318, while 70 match none.

The harness counts a match when the sim's name is the ID itself, or the ID followed by `_` and more, since the sim adds the template's suffix: `Switch_Battery_Master` is listed as `SWITCH_BATTERY_MASTER_2STATES`. How many of the 318 names match no ID the files declare wasn't counted: 318 less 153 is 165, but the harness counts IDs, not names, and one name can match two IDs, or one ID several names. Whether the 70 are missing from the sim's list, or listed under names that follow another rule, wasn't looked into. The harness wrote the input events it found into its full recording, `run-a2a-pa24-comanche-2026-10-01-18-20-15.ndjson`, beside the run's report.

The harness set two of them through SimConnect, the sim's interface for outside programs, with `SimConnect_SetInputEvent`:

| Input event | Set to | What moved |
| --- | --- | --- |
| `SWITCH_BATTERY_MASTER_2STATES`, the battery switch | 0, then back to 1 | `L:Battery1Switch` followed it each time, and the input event read the new value. `A:ELECTRICAL MASTER BATTERY:1`, the sim's own battery switch, stayed 1 through the 1.5 seconds watched after each |
| `RADIO1_DME_SWITCH_DRAG`, the DME switch | 1, from 0 | Nothing: `L:DmeFunction` and its helpers `_Position` and `_Knob` stayed 0, and the input event read 0 again |

The DME switch's input event only gives the control its tooltip: the code of each of its presets is empty, and what a click does sits in the cockpit model's mouse handling. So a profile can't move it through its input event.

Dual Input itself doesn't set input events this way. It calls their presets from its own module inside the sim, as [calculator code](../decisions/why-do-events-and-presets-go-as-calculator-code.md), and no preset of the PA-24's has been tried. [SimConnect doesn't list presets](does-simconnect-list-an-input-events-presets.md), only the input events.

## The sim's key events

A [key event](../../parts/sim/key-events.md) is one of the sim's standard commands. The harness sent each through SimConnect and watched for 2 seconds:

| Key event | What moved |
| --- | --- |
| `K:ELECT_FUEL_PUMP1_SET` 1 | `A:GENERAL ENG FUEL PUMP SWITCH:1`, from 0 to 1 |
| `K:TOGGLE_AVIONICS_MASTER` | `A:AVIONICS MASTER SWITCH:1`, from 1 to 0 |
| `K:TOGGLE_BEACON_LIGHTS` | Both `A:LIGHT BEACON` and A2A's `L:BeaconLightSwitch`, from 1 to 0 |
| `K:PITOT_HEAT_ON` | Nothing to see, since the pitot heat was already on |

The harness also listened for each event twice: at the highest priority, and at 10,000,001, just below the highest priority at which a SimConnect program can hide an event from the programs after it. The low listener didn't hear the beacon's or the pitot heat's event, so some program at or above that priority hid them, but the beacon still switched off. Which program hid them wasn't found. Whether the pitot heat's event would turn it on from off is still open.

## Its radios

On each of the run's two loads, the harness set the radios and the transponder with their key events:

- **Loaded on the runway,** the standby and active COM frequencies and the transponder code each took the new value and held it. The NAV frequency was sent the value it already had, so it showed nothing.
- **Loaded parked,** the COM frequencies and the transponder code never changed in the 2 seconds watched. The avionics master had gone from on to off during that load, which may be why, but that's unverified.

## Where it was measured

The harness is `experiments/areas/aircraft/run.mjs`, with the PA-24's tests in `tests/a2a-pa24-comanche.mjs` beside it. The run counted here is `experiments/areas/aircraft/results/run-a2a-pa24-comanche-2026-10-01-18-20-15.txt`. Earlier runs that day, in the same folder, found the same 153 of 223. They listened for the key events at the default priority, where every event looked hidden. With the sim's own Cessna 152 loaded, another program hid even the COM standby frequency's event from a listener there, so from the run of `18-11-10` on, the harness moved its low listener up to 10,000,001, and checked it with an event no program hid. The results on what was hidden from the runs before it don't count.

The sim crashed often during these loads, so this was the only aircraft the harness answered questions for. [Can a program load a flight with nobody at the sim?](can-a-program-load-a-flight-with-nobody-at-the-sim.md) tells that part.
