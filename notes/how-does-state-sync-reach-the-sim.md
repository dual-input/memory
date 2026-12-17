---
title: State sync reads and writes by name through sim variables, which picks the route for each kind of name
kind: how it works
about: [sync/state-sync, sim/simconnect, sim/calculator-code]
date: 2026-12-03
code: [src/platform/sim-variables/src/lib.rs, src/features/state-sync/core/src/watch.rs, src/features/state-sync/core/src/carry.rs]
---

| Name | Read by | Written by |
| --- | --- | --- |
| `L:`, `Z:`, `O:`, `A:` | SimConnect, every frame, when it changes | SimConnect |
| `B:` | SimConnect: one read, then its subscription | Its preset, as calculator code |
| `K:` | A SimConnect group that masks nothing | Calculator code |
| `H:` | One cockpit panel, through the panel module `h-events` | Calculator code |
| `instrument()` | Its own panel, through `instrument-reads`, every 250ms | Nothing writes one |

Calculator code runs in our WASM module, fed through one routine, so a write function's events, presets, and `H:` events keep their order ([why calculator code](why-do-events-and-presets-go-as-calculator-code.md)).
Whether an aircraft sees a variable's write and an event in the order sent is [open](do-writes-to-two-variables-keep-their-order.md), since they travel different ways.

An input event needs the first read because [subscribing reports nothing until it changes](what-does-subscribing-to-an-input-event-report.md).

`sim-variables` is the platform's, and any feature can use it.
Its connection lasts one flight, and watches of one name are shared.
State sync keeps a connection of its own for the sim's frames, which pace the engine.

`Live::carry_out` hands over each run of actions in one call, which keeps their order.

## History

- 2026-11-27: A `K:` event went through SimConnect, by the older call with one value and by `_EX1` with more. [The C172's covers ignore it there](which-key-events-does-an-aircraft-ignore-through-simconnect.md).
- 2026-11-23: State sync held these routes itself. They moved to `sim-variables` so the profile extension could read and write by name too.
- 2026-11-17: Presets were called through `fsVarsBVarCall`, which [jams them](why-does-fsvarsbvarcall-jam-an-input-event.md).
- 2026-11-10: `H:` events were to go through `fsEventsHEventCall`, which [reaches no panel](how-does-a-wasm-module-fire-an-h-event.md).
