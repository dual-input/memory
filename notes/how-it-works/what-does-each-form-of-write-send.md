---
title: What does each form of write send?
about: [sync/engine/writes]
date: 2026-12-03
code: [src/engines/sync-engine/src/runs.rs, src/engines/sync-engine/src/state.rs]
---

Each form turns one value, such as "the battery is now 1", into the actions that aircraft needs: setting a variable, sending an event once, or sending it several times. An aircraft's profile picks a form for each control in its `write` field.

| Form | What it sends | If the control already has the value |
| --- | --- | --- |
| [A name](#a-name) | One action, with the value | Nothing |
| [A name with a calculation](#a-name-with-a-calculation) | One action, with the result | Nothing |
| [`toggle`](#toggle) | One event, without the value | Nothing |
| [`inc` and `dec`](#inc-and-dec) | One event for each step of the difference | Nothing |
| [A function](#a-function) | Whatever it asks for | It still runs, and decides for itself, though a [catch-up](how-does-a-catch-up-run.md) skips the control |
| `none` | Nothing, ever | Nothing |

The examples come from the test profiles of the Baron 58P and the Cessna 172.

## A name

`write: K('BEACON_LIGHTS_SET')` sends that event with the value. What goes out depends on the kind of name:

| Name | What happens |
| --- | --- |
| `L()`, `A()`, `Z()`, `O()` | The variable is set to the value |
| `B()` | The input event's preset, such as `B('ELECTRICAL_BATTERY_1_Set')`, is called with the value |
| `K()` | The event is sent with the value |
| `H()` | The event is fired. It carries no value. |

A `K:` event can take several values. The written one goes where `value` stands, or last if the name doesn't say. So `K('FUELSYSTEM_PUMP_SET', 1)` sends 1, the pump's number, and then the value. `K:` values go out as whole numbers, with any fraction cut off.

## A name with a calculation

`write: K('KOHLSMAN_SET', Math.round(value * 16), 0)` converts the value first. For 1013.25 hPa it sends 16212, then 0. The calculation can use only `value` and plain JavaScript, not other controls.

## `toggle`

```yaml
toggle: B('ELECTRICAL_Battery_1_Toggle')
```

This is for a control that can only be flipped. The sync engine, the part of Dual Input that decides what to write, compares the control with the value wanted and flips it once if they differ.

Some presets flip only when they're called with a certain number, as the one for the Cessna 172's pitot cover does. The profile then gives that number, as in `toggle: B('UNKNOWN_COVER_PITOT_Set', 1)`, and it's always the one sent.

## `inc` and `dec`

```yaml
inc: K('VOR1_OBI_INC')
dec: K('VOR1_OBI_DEC')
wrap: true
range: [0, 359]
```

This is for a knob that only moves in steps. The engine divides the difference by `step`, which is 1 unless the profile sets it, and rounds to whole steps.

- **With `wrap: true`**, it goes the shorter way round. From 350 to 10 is 20 `inc` events, not 340 `dec` events.
- **With `wrap: false`**, it goes straight there, and stops at the ends of `range` if there is one.
- **Steps go out one a frame**, unless the profile sets a slower `pace`, as [the A350 needs](../findings/how-fast-does-the-a350-take-commands.md).
- **The engine counts its own steps** instead of reading the knob after each one, because a reading can lag behind. If a newer value arrives partway, it carries on from its count toward the new value.

## A function

It sends the actions of one run, in the order the function called them. [How does a write function run?](how-does-a-write-function-run.md) has the details.

## `none`

The control is only watched. The PCs compare their values and log a difference.

## Entries that repeat an event

An [event entry](how-does-an-event-entry-sync.md), such as one for a button press, can use only a name, with or without a calculation, or a function. It has no value in the cockpit to compare or step from. If the event carried no value, a name that sets a variable and a name with a calculation both send nothing.

## How it reaches the sim

Variables are set through SimConnect, the sim's interface for other programs. Events and presets run inside the sim, [as calculator code](../decisions/why-do-events-and-presets-go-as-calculator-code.md).

Some forms [wait for other writes](when-does-a-write-wait.md) before they go, and most are [checked afterwards](how-is-a-write-checked.md).

## In the code

`write_now` in `src/engines/sync-engine/src/state.rs` chooses what to do for each form. `action` and `steps` in `runs.rs` beside it place the value and count the steps.

## History

- 2026-11-29: A function said what its entry would read by returning it, from 2026-11-17, and before that it couldn't say. `expect()` took over because returning a reading asked more of an author than someone who isn't a programmer can know.
- 2026-11-29: A `K:` event's written value went before its other values. The SDK lists them the other way round.
