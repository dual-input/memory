---
title: How does a program reach one component's variable?
about: [sim/variables, sim/model-behaviors, sim/simconnect]
date: 2026-12-17
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, asobo_c172sp, bksq-aircraft-baronpro with no version recorded]
code: [src/features/authoring/core/src/paths.rs, src/engines/profile-engine/src/names.rs, src/platform/sim-variables/src/watches.rs, experiments/areas/profiles/lib/path-check.mjs, experiments/areas/profiles/p24-component-paths.mjs, experiments/areas/profiles/p26-reach-sitting.mjs, experiments/areas/profiles/p27-module-sitting.mjs, experiments/areas/profiles/p27-module]
---

Through [SimConnect](../../parts/sim/simconnect.md), the sim's interface for outside programs, by the component's path: `O:`, the path, and the variable's name, as `O:CLOCK_DIGITAL_01:INSTRUMENT_CLOCK_OAT_BUTTON:_ButtonAnimVar`. It reads and writes in both kinds of aircraft we tried. But SimConnect never refuses a path, and a wrong one quietly reaches a variable no component uses, so Dual Input checks each path a profile names.

A component is one piece of an aircraft's [model behaviors](../../parts/sim/model-behaviors.md), such as one button, and an `O:` [variable](../../parts/sim/variables.md) is one it keeps for itself. A profile, the file that tells Dual Input how to sync an aircraft, names one with `O()`, and the core reads and writes it through SimConnect as it does `L:` variables.

Measured on MSFS 2024 12.2.282174.999 on 2026-12-02 and 2026-12-03, in the C172SP Classic Passengers, an aircraft built of MSFS 2024 attachments, and the Black Square Baron 58P Professional, a single model of the MSFS 2020 kind.

## How SimConnect reads a path

The SDK gives the form as `O:Path:To:Component@alias:NAME` and says little else. We found:

- **A path that names no component isn't refused.** Every such path, with no alias or with a valid one, reads and writes one variable for each variable name, shared by all of them and used by no component. A write there reads back as if it had worked.
- **An alias must name a model or an attachment,** such as `interior` or `ENGINE`, or an attachment's alias in the aircraft's `attached_objects.cfg`, such as `Interior_Classic` or `GNS530`. Any other alias reads 0 and drops a write.
- **An alias reaches a component only in the model or attachment it sits in.** The GNS 530's CLR button, `AS530:AS530_PUSH_CLEAR_1`, answered with no alias and with `@GNS530`, its attachment's, and fell into the shared variable with `@Interior_Classic`. The flap lever, `HANDLING:HANDLING_LEVER_FLAPS`, sits in the interior model itself, and answered with no alias and with `@Interior_Classic`. The clock's button, in an attachment with no alias, answered only with none: `@interior` and `@Interior_Classic` fell into the shared variable. In the Baron, `@interior` reached the weather radar's buttons too. No alias reached every component we tried.
- **Case doesn't matter.** The clock's path in lowercase reached the button.
- **A path can't be guessed.** None of 1,333 guessed paths for the clock's button, to three levels deep, reached it. A path comes from Developer Mode's behaviors debugger or from the nesting of `<Component>` elements in the aircraft's XML, as the Baron's `AVIONICS:WeatherRadar:RadarRangeUp` did.
- **Calculator code didn't reach it.** The sim's scripting language, run from another program's module inside the sim, wrote the clock's `_ButtonAnimVar` with no effect, and read 0 where SimConnect had written.

To tell a real path, we wrote 0.01 to a button's `_ButtonAnimVar`: only at a real button does the button's own code take it back to 0, within 100ms.

## A variable that holds state may drive nothing

The C172's flap lever keeps its position in `O:HANDLING_Flaps_Position`, in the unit `Position 16k`. Read at `HANDLING:HANDLING_LEVER_FLAPS`, it followed the lever, from 0 to 8192.5 at half flaps. A write of 8192.5 held, and moved neither the lever, nor `A:FLAPS HANDLE PERCENT`, nor the lever's input event. So reading a component's state can work where writing it does nothing.

Not every control keeps such a variable: the panel dimmer's input event keeps its state in an `L:` variable named for its preset, `L:LIGHTING_PANEL_1`.

## From a module inside the sim

The sim's Vars API, which a module inside the sim calls, has `fsVarsRegisterOVar(name, path)`, `fsVarsGetOVarId`, and `fsVarsOVarSet`. A probe module of ours tried them:

- **In the C172 they worked.** They pressed the clock's button twice, and found the GNS 530's button and the flap lever at the same paths and aliases as SimConnect. A path that names no component gets -1, so the module never reaches the shared variable.
- **In the Baron they refused every path,** the real ones included, while SimConnect reached them. Back in a C172 flight after the Baron, they found the C172's paths again.

So the Vars API reached the components of an aircraft built of attachments and none of one built as a single model. With one aircraft of each kind, whether the kind is what decides it is unverified. Dual Input's own module has no `O:` route, and the core uses SimConnect.

## Telling a wrong path

We tried two checks on real paths and wrong ones:

| What's wrong | A marker through SimConnect | The module's `fsVarsGetOVarId` |
| --- | --- | --- |
| The path names no component: the button's name alone, or part of its path | Caught: the shared variable | Caught: -1 |
| The alias names nothing | Caught: the alias drops the marker | Caught: -1 |
| The alias names a model the component isn't in, `@interior` on the clock | Caught: the shared variable | Caught: -1 |
| The component has no variable of that name, made up or misspelled | Missed: reads as the component's own | Caught: -1, until a SimConnect data definition creates it |
| The path stops at a real component above, `CLOCK_DIGITAL_01` | Missed: reads as the component's own | Not tried before SimConnect had read it |
| A real path in the Baron | Passes | Wrongly refused: -1 |

The marker check writes a value no cockpit variable holds by chance at a made-up path with the author's alias and variable name, then reads that path and the author's. If the made-up path doesn't hold the marker, the alias names nothing. If the author's path reads the marker too, it's the shared variable. Then it puts back what the made-up path held. It only ever writes the shared variable, which no component reads.

The module's lookup misses less, but only for a while. A SimConnect data definition of a name a real component lacks creates that variable there: `fsVarsGetOVarId` refused three fresh names at real components, and after one SimConnect read of each, returned new ids, 682 to 684, where the real variables had 140 to 450. `fsVarsRegisterOVar` creates such a name too. A flight's load clears them.

## The check Dual Input runs

Dual Input runs the marker check on a profile's `O()` paths while its author has it open in a flight, and shows an error on a wrong one. [How does Dual Input check an `O()` path while a profile is written?](../how-it-works/how-does-authoring-check-o-paths.md) has how it runs and what it misses.

## Where the runs are

The probes are `p24-component-paths.mjs`, `p26-reach-sitting.mjs`, `p27-module-sitting.mjs`, and the probe module in `p27-module/`, in `experiments/areas/profiles/`, with the marker check in `lib/path-check.mjs` there. Their runs are in `results/` there, named for each probe: `p26-reach-check-2026-12-02-23-19-18.txt` for the C172 and `p27-module-check-2026-12-02-23-16-28.txt` for the Baron. p24's first two runs came from earlier versions that wrote only at paths with no alias, and p26's first check guessed the dimmer's variable, so the later runs are the ones this rests on.
