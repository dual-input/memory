---
title: Why do events and presets go as calculator code?
kind: decision
about: [sync/state-sync, sim/calculator-code, sim/input-events, sim/key-events, sim/html-events]
date: 2026-11-27
rests_on: [how-does-a-wasm-module-fire-an-h-event, why-does-fsvarsbvarcall-jam-an-input-event, which-key-events-does-an-aircraft-ignore-through-simconnect, does-simconnect-list-an-input-events-presets]
code: [src/platform/sim-variables/src/actions.rs, src/sim-package/wasm-module/]
---

Because it's the one way we've seen work for all three kinds a profile can send: HTML events, input event presets, and key events. Calculator code is the sim's own scripting language, which aircraft use for their own switches. The SDK's own functions failed or jammed the control. SimConnect, the sim's interface for outside programs, has no way we know of to send two of the kinds, and one aircraft ignored the third when it came that way.

When one pilot moves a control, Dual Input moves the same control in the other cockpits. Many controls move only when something is fired at them, and there are three kinds. Dual Input's module, which runs inside the sim, sends each as a line of calculator code:

| Kind | What it is | Example |
| --- | --- | --- |
| [HTML event](../parts/sim/html-events.md), `H:` | A message to the cockpit's panels | `(>H:adf_SetRst)` |
| [Input event](../parts/sim/input-events.md) preset, `B:` | An operation on one of the aircraft's controls | `90 (>B:INSTRUMENT_Heading_Bug_Set)` |
| [Key event](../parts/sim/key-events.md), `K:` | A command such as "toggle the beacon" | `1 2 (>K:2:COVER_SET)` |

## What it was chosen over

We decided each kind separately, after a test on MSFS 2024 or a search through what we knew.

**HTML events, 2026-11-10.** The first choice was the sim SDK's own function, `fsEventsHEventCall`. It returned an error all four ways we called it, and none of the A350's 18 panels heard anything. The same kind of event sent as calculator code reached all 18. The SDK describes no way to fire one through SimConnect.

**Presets, 2026-11-17.** Two other ways were ruled out:

- SimConnect can't call them, because [it doesn't list them](does-simconnect-list-an-input-events-presets.md).
- The SDK's function `fsVarsBVarCall` was used at first. Called with a value, it worked once and then [jammed the control](why-does-fsvarsbvarcall-jam-an-input-event.md) until the flight was loaded again. Calculator code landed all 16 values in the same test.

A third way worked: in the Baron 58P, a script in a cockpit panel also set every value within a control's range, as long as `fsVarsBVarCall` hadn't jammed it first. The record doesn't say why we didn't choose it.

**Key events, 2026-11-27.** These went through SimConnect until the C172's pitot cover ignored `K:COVER_SET` sent that way. The sim reported the event with the right values, but the cover moved only for calculator code. We don't know why. In the Baron 58P, 14 controls took their events both ways, so calculator code was the one route that worked in both aircraft.

## What else it gives us

- **Order.** All three kinds travel to the module together, so a profile's write function has them fired in the order it lists them.
- **A known path.** FS Copilot, an earlier shared-cockpit program, sends its writes as calculator code too.

## What it costs

- **The SDK marks the call as deprecated.** The function that runs calculator code, `execute_calculator_code`, could go in a future sim update. Nothing else runs calculator code. For HTML events, the plan is then to try the SDK's function again, in ways we haven't tested: with a `Vec3d` or a string as its parameter, or from a gauge's module.
- **Mistakes are silent.** Calculator code gives no error for a name the aircraft doesn't have. Only [checking the control afterwards](how-is-a-write-checked.md) shows that nothing happened, and that works only for a control with a value to read.
- **It needs our module.** If the module stops, no event or preset goes out. The banner then tells the pilot "Dual Input's WASM module stopped".
- **Names are restricted.** A name is written into the code, so one with a character that could change the code's meaning is refused.

## What doesn't go this way

- **Variables** are still set through SimConnect, which worked in the six aircraft tested. They also keep working if our module stops.
- **Dual Input's own key events**, such as the simulation rate, keep their earlier routes, because each works where we measured it.

People who write profiles never write calculator code. They write `K('COVER_SET', 2, value)`, and the module adds the rest.

A key event's code is built by `key_code` in `src/platform/routine-host/src/events.rs`, and the module itself is in `src/sim-package/wasm-module/`. The tests are `p30-h-events` and `p32-presets` in `experiments/areas/sync/`, and `p07-cover-set.mjs` and `p08-baron-index-keys.mjs` in `experiments/areas/profiles/`. For every route, see [how state sync reaches the sim](how-does-state-sync-reach-the-sim.md).

## History

- 2026-11-27: `K:` events went through SimConnect, by the older call with one value, because the PMDG 777 dropped an axis event sent by the newer one.
- 2026-11-17: Presets went through `fsVarsBVarCall`.
- 2026-11-10: `H:` events went through `fsEventsHEventCall`.
- 2026-11-09: Input events were to be set through SimConnect.
