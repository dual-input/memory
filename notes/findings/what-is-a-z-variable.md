---
title: What is a `Z:` variable?
about: [sim/variables]
date: 2026-12-03
evidence: measured
seen_on: ["MSFS 2024, version not recorded", MSFS 2024 SDK 1.8.1, asobo_c172sp]
code: [src/engines/profile-engine/src/names.rs, src/platform/sim-variables/src/watches.rs]
---

A `Z:` variable is a named number that belongs to one object in the sim, such as one aircraft, so each copy of the aircraft has its own. `L:1:X` is another way of writing `Z:X`: they are one variable. An `L:` variable, by contrast, is shared by the whole sim.

MSFS 2024's own templates, the shared code Asobo provides for building cockpits, keep much of their state in `Z:` variables, so a profile, the file that tells Dual Input how to sync an aircraft, needs to name them. It does with `Z()`. [Variables](../../parts/sim/variables.md) has the other kinds.

## How we know they're one

Three sources in the SDK say so:

- The Reverse Polish Notation page's `L:1` row, "Local Variable (Scoped)", gives each instance of an aircraft its own copy, where an `L:` "is shared between aircraft". Of sharing, its `L` row says "In general this is not what you want and you should use the scoped L:1 variable type instead."
- The page on `SimConnect_AddToDataDefinition` takes "Z:VARIABLE_NAME" and "L:1:VARIABLE_NAME" alike.
- Each `Z:` function in `MSFS_Vars.h`, the header of the Vars API a module inside the sim calls, is "same as L:1 Var" (SDK 1.8.1).

And three runs in the sim agree:

| What we did | What happened |
| --- | --- |
| A model of our own read variables our module had set with `fsVarsZVarSet`, as `(Z:CROSSCHECK_SCALE)` and `(L:1:CROSSCHECK_COLOR)` | It read both (2026-10-03) |
| A profile of the C172 wrote `L('1:Anim_CARGO_LEFT_Position')`, which the core sent to SimConnect as `L:1:Anim_CARGO_LEFT_Position` | It worked (2026-11-27) |
| A core that sends `Z()` as `Z:` and the name ran `write: Z('Anim_CARGO_LEFT_Position')` in the same C172 | The cargo door moved (2026-11-28) |

## Who uses them

Counted on 2026-11-27, every `(L:` and `(>L:` in the XML:

- **Asobo's templates.** The 2024 set, `ModelBehaviorDefs/Asobo_EX1`, uses `L:1:` 30 times and `L:` twice, in names such as `L:1:XMLVAR_3D_EFB_Hidden` and `L:1:XMLVAR_WIPER_POSITION`. The 2020 set, `Asobo`, has `L:` 289 times and `L:1:` 9.
- **Third-party aircraft, less.** The A220 has 10, the Aerostar 600 8, the PA-24 4, and the Fenix A320 1. The Baron, the Bonanza, the PMDG 777, and the L-1011 have none, and none of these eight aircraft spells one `Z:`.
- **FS Copilot,** another program that syncs cockpits: its 128 profiles hold 26 `Z:` lines, nearly all `Z:AUDIO_Knob_Selector_1`, and no `L:1:`.

Nothing in the sim lists `Z:` names. The Vars API's `Z:` calls only register, look up, read, and write a name, with no call that lists them as the older gauge API lists `L:` names. So an author finds them in the aircraft's XML.

## What it means for profiles

We decided on 2026-11-27 that a `Z:` variable has one spelling in a profile, `Z(name, unit)`, which goes wherever `L()` goes. `L('1:X')` fails the profile's load with an error that names `Z('X')` instead. The core sends a `Z()` to SimConnect as `Z:` and the name, and reads it in `Number` when the profile gives no unit.

## The other kinds a profile couldn't name

The same search found two more kinds of variable that profiles had no way to name:

- **`O:` and `I:`,** which belong to one component, or to one instrument and the components in it. Third-party aircraft use `O:` heavily: the L-1011's XML has 14,241 `O:` names, the Bonanza's 623, and the Baron's 386, most of them helpers for dragging and animating, such as `O:_MouseDownRelativePosX` and `O:lastAnimValue`. Profiles gained `O()` on 2026-12-03, which [how a program reaches one component's variable](how-does-a-program-reach-one-components-variable.md) covers. `I:` still has no name in a profile, and we haven't tried one.
- **An `A:` variable with a second parameter,** which calculator code, the sim's scripting language, takes from its stack, as in `2 (A:1:WEAR AND TEAR LEVER:39, Percent)` (SDK, Simulation Variables, "SimVars With Multiple Indices"). We haven't found how SimConnect takes one, so whether `A()` can name one is unknown. No aircraft we fly needs one yet.
