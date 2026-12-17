---
title: "Every event and preset a profile writes goes as calculator code from our WASM module, the one route that worked in every case we've measured"
kind: decision
about: [sync/state-sync, sim/calculator-code, sim/input-events, sim/key-events, sim/html-events]
date: 2026-11-27
rests_on: [how-does-a-wasm-module-fire-an-h-event, why-does-fsvarsbvarcall-jam-an-input-event, which-key-events-does-an-aircraft-ignore-through-simconnect, does-simconnect-list-an-input-events-presets]
code: [src/platform/sim-variables/src/actions.rs, src/sim-package/wasm-module/]
---

Each other route failed somewhere:

| Route | What went wrong |
| --- | --- |
| `fsEventsHEventCall`, for `H:` | Returns an error, and no panel hears it |
| `fsVarsBVarCall`, for a preset | With a value, it lands once and then jams the control until the flight reloads |
| `SimConnect_SetInputEvent`, for a preset | SimConnect's list has no presets, so there's nothing to call |
| SimConnect, for `K:` | The C172's pitot cover ignores `K:COVER_SET` sent that way |

One routine carries all three, so a write function's actions reach the sim in the order it wrote them.

**The risk:** the SDK calls `execute_calculator_code` deprecated.
If an update takes it away, the first thing to try again is the SDK's own calls.
`fsEventsHEventCall` was never tried with a `Vec3d` or a string, or from a gauge's module.

Profiles still hold no calculator code of their own: the engine can't pace, order, or recognize a write it can't see.

The platform's own `K:` events, such as the freeze and the sim rate, keep SimConnect, since each works there.

## History

- 2026-11-27: `K:` events went through SimConnect, by the older call with one value, because the PMDG 777 dropped an axis event sent by the newer one.
- 2026-11-17: Presets went through `fsVarsBVarCall`.
- 2026-11-10: `H:` events went through `fsEventsHEventCall`.
- 2026-11-09: Input events were to be set through SimConnect.
