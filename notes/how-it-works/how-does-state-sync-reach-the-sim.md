---
title: How does state sync reach the sim?
about: [sync/state-sync, sim/simconnect, sim/calculator-code]
date: 2026-12-03
code: [src/platform/sim-variables/src/lib.rs, src/features/state-sync/core/src/watch.rs, src/features/state-sync/core/src/carry.rs]
---

State sync reaches the sim in three ways: through SimConnect, the sim's interface for outside programs; through Dual Input's own module, which runs inside the sim; and through small scripts in the cockpit's panels. The kind of name a control has decides which one is used.

[State sync](../../parts/sync/state-sync.md) is the part of Dual Input that keeps switches and knobs the same in every cockpit. An aircraft's profile, the file that lists its controls, names what to read and what to write for each one. The [sync engine](../../parts/sync/engine.md) decides what to do with those names, and state sync has it done.

## The route for each kind of name

| Name in the profile | What it is | Read or heard through | Written through |
| --- | --- | --- | --- |
| `A:`, `L:`, `Z:`, `O:` | A variable, the sim's own or the aircraft's | SimConnect | SimConnect |
| `B:` | An [input event](../../parts/sim/input-events.md), the aircraft's name for one of its controls | SimConnect | Our module, by calling one of its presets |
| `K:` | A [key event](../../parts/sim/key-events.md), a command such as "toggle the beacon" | SimConnect | Our module |
| `H:` | An [HTML event](../../parts/sim/html-events.md), sent to the cockpit's panels | A script in one panel | Our module |
| `instrument()` | A value inside a gauge's JavaScript | A script in that gauge's panel | Can't be written |

SimConnect reports a variable when it changes, checking every frame. An input event is read once at the start, because [subscribing to it reports only later changes](../findings/what-does-subscribing-to-an-input-event-report.md). Listening to a key event doesn't block it, so the aircraft still gets it. The script that reads `instrument()` values does so every 250ms.

## How a write travels

1. The engine returns a list of actions, such as "set this variable" or "fire this event".
2. State sync passes the list to `sim-variables`, the shared code that knows the routes. Other features use it too.
3. Variables go out through SimConnect. Events and presets that follow each other are grouped and sent to our module together.
4. The module runs each event and preset as [calculator code](../decisions/why-do-events-and-presets-go-as-calculator-code.md), the sim's own scripting language, in the order given.

The module carries out each group only once. The core, Dual Input's program on the pilot's PC, rewrites the latest group every 200ms to show it's still running, and repeating a toggle would flip the switch back.

Events and presets keep their order among themselves. Whether the sim also keeps the order between a variable set through SimConnect and an event fired by the module isn't proven. In the one test of it, on the L-1011 on 2026-11-10, the simulated flight engineer acted on an event fired after a switch was written, as intended.

## When it works

- **Only in a session's flight.** Outside one, actions do nothing. When the pilot leaves the flight, the SimConnect connection closes and every watch ends with it.
- **A refused name.** If the sim refuses to read a name, its control gets no reading, and the core logs it. If a gauge's value can't be read, the pilot also sees ["Couldn't sync"](what-does-a-pilot-see-of-sync.md).
- **A misspelled event or preset.** Calculator code reports no error for it. Only the [check after a write](how-is-a-write-checked.md) can show that nothing moved, and a control that Dual Input can't read a value for, such as one synced as an event, has no such check.

State sync also has a SimConnect connection of its own, which only tells it when the sim draws a frame. The engine times its steps and checks by those frames.

## In the code

- `src/features/state-sync/core/src/carry.rs` hands over the engine's actions.
- `src/platform/sim-variables/src/lib.rs` has the table of routes, and `actions.rs` beside it groups the events.
- `src/platform/routine-host/src/events.rs` is the module's side.
- `src/platform/sim-variables/panel/src/` holds the two panel scripts, `h-events.ts` and `instrument-reads.ts`.

See also [why one panel hears every H: event](../decisions/why-does-one-panel-hear-every-h-event.md) and [what each form of write sends](what-does-each-form-of-write-send.md).

## History

- 2026-11-27: A `K:` event went through SimConnect, by the older call with one value and by `_EX1` with more. [The C172's covers ignore it there](../findings/which-key-events-does-an-aircraft-ignore-through-simconnect.md).
- 2026-11-23: State sync held these routes itself. They moved to `sim-variables` so the profile extension could read and write by name too.
- 2026-11-17: Presets were called through `fsVarsBVarCall`, which [jams them](../findings/why-does-fsvarsbvarcall-jam-an-input-event.md).
- 2026-11-10: `H:` events were to go through `fsEventsHEventCall`, which [reaches no panel](../findings/how-does-a-wasm-module-fire-an-h-event.md).
