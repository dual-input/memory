---
title: How does a WASM module fire an `H:` event?
about: [sim/html-events, sim/calculator-code]
date: 2026-11-10
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, inibuilds-aircraft-a350]
code: [experiments/areas/sync/p30-h-events/]
---

By running a line of [calculator code](../../parts/sim/calculator-code.md), the sim's own scripting language, such as `(>H:adf_SetRst)`. The sim's SDK has a function made for the job, `fsEventsHEventCall`, but it failed every way we called it.

A WASM module is a small program that runs inside the sim, and Dual Input has one. An [H: event](../../parts/sim/html-events.md) is a message to the cockpit's panels, the web pages that draw its instruments. Dual Input fires one when a pilot's action has to be repeated in the other cockpit and the aircraft listens for it that way.

## What was measured

On 2026-11-10, in the iniBuilds A350 on MSFS 2024 (12.2.282174.999), a test module fired an event five ways while a listener waited in each of the 18 cockpit panels:

| How it was fired | What the call returned | Panels that heard it |
| --- | --- | --- |
| `fsEventsHEventCall`, no parameters, a null array | Error | 0 of 18 |
| The same, with an array that points at a value | Error | 0 of 18 |
| `fsEventsHEventCall`, one whole number | Error | 0 of 18 |
| `fsEventsHEventCall`, with the name registered as `H:…` | Error | 0 of 18 |
| `execute_calculator_code("(>H:…)")` | 1, success | 18 of 18 |

Registering the names worked each time. Only the call failed, with `FS_EVENTS_ERROR_FAIL`.

Dual Input's module was then changed to use calculator code and tried in two aircraft the same day:

- **L-1011:** the simulated flight engineer acted on `H:FUEL`, 132ms after the test wrote the fuel pump switch. The day before, with the SDK's function, the engineer never did.
- **Baron 58P:** a panel heard both of two `H:adf_SetRst` fired together.

## What it shows

- **Calculator code reaches every panel**, so Dual Input fires every H: event that way.
- **A success means little.** In general, calculator code gives no error for a name that nothing listens for.

## What isn't known

- **Why the SDK's function fails.** It may be broken in this version of the sim. It may also need a kind of parameter we didn't try, such as a string or the `Vec3d` in the SDK's one example, or a module that belongs to a gauge. Ours stands alone.
- **How long calculator code will last.** The SDK (1.7.3) marks `execute_calculator_code` as deprecated. If a sim update removes it, the SDK's function is the one to try again, in those untested ways.

## Where to check

The test is `experiments/areas/sync/p30-h-events/`, and its report is `p30-h-events-2026-11-10-08-45-37.txt` in `experiments/areas/sync/results/`. In Dual Input, `src/platform/routine-host/src/events.rs` passes each event on to be fired.

See also [why events and presets go as calculator code](../decisions/why-do-events-and-presets-go-as-calculator-code.md) and, for the other direction, [why one panel hears every H: event](../decisions/why-does-one-panel-hear-every-h-event.md).
