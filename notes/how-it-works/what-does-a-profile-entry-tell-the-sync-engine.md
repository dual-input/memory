---
title: What does a profile entry tell the sync engine?
about: [sync/engine]
date: 2026-12-02
code: [src/engines/profile-engine/src/format.rs]
---

A profile entry tells the sync engine where to read one cockpit control and how to change it. It can also say who may move the control and how small a difference to overlook. An aircraft's profile is a file with one entry for each control that syncs.

This is the Baron 58P's battery switch:

```yaml
battery:
  name: Battery
  read: B('ELECTRICAL_Battery_1')
  write:
    toggle: B('ELECTRICAL_Battery_1_Toggle')
```

It says that the switch's position is in `ELECTRICAL_Battery_1`, and that the only way to move it is an event that flips it. [The sync engine](../../parts/sync/engine.md) works out the rest, such as flipping it only when the two cockpits differ.

## Two kinds of entry

- **A state entry has `read`.** The control has a value, and every cockpit is kept at the same one, unless its `write` is `none`. A pilot who joins late gets the current value.
- **An event entry has `on`.** There's only a moment when something happens, such as a button press, and the other cockpits [repeat it](how-does-an-event-entry-sync.md). It isn't repeated for a pilot who joins later.

A control that works by its sequence of moves needs an event entry. By its manual, the iniBuilds A380's refuel selector starts refueling only after AUTO, OFF, AUTO. As a state entry, it would give a late joiner only the last AUTO. We haven't tried it in the aircraft.

## The fields the engine uses

| Field | What it tells the engine |
| --- | --- |
| The key, such as `battery` | Which entry a change belongs to. It's sent with every change. |
| `name` | What to call the control in a message such as "Couldn't sync Battery" |
| `read` | The variable, input event, or gauge value to watch, or the events or variable to count from when the control's value can't be read |
| `default` | Where that count starts. It's needed for a [shadow value](how-does-a-shadow-value-work.md), and allowed nowhere else. |
| `on` | The event that counts as one occurrence, or a variable whose every rise from 0 does |
| `write` | How to change the control |
| `owner` | `shared`, the default, lets any pilot's change through. With `pilot_flying`, anyone else's change is [put back](../decisions/why-is-a-following-pilots-change-put-back.md). |
| `tolerance` | [How close two values must be](how-does-a-tolerance-work.md) to count as the same |
| `ignore` | Other events the same action sets off, which [shouldn't be sent too](how-does-ignore-work.md) |

`name` and `write` are always required, along with `read` or `on`. An event entry takes no `default`, `owner`, or `tolerance`.

An entry should write the variable the aircraft works the control out from, not a readout the aircraft computes. The aircraft can rebuild a readout over what Dual Input wrote.

## The forms of `write`

| Form | What the engine does |
| --- | --- |
| A name | Sets that variable, or sends that event, with the value |
| `toggle` | Sends the event only if the control differs from the value wanted |
| `inc` and `dec` | Sends as many steps as the difference needs |
| A function | [Runs it](how-does-a-write-function-run.md) with the value, and carries out the writes it asks for |
| `none` | Never writes. It compares the cockpits, and a difference goes in the log. |

A name can also contain a calculation, such as `K('KOHLSMAN_SET', Math.round(value * 16), 0)`. An event entry can use only a name or a function, because an event has no value to compare or step from. [What each form of write sends](what-does-each-form-of-write-send.md) has the details.

## What an entry leaves out

An entry doesn't say when to write, how to check it, or which of two pilots' changes wins. Those rules are the engine's, and are the same for every aircraft. The one thing an entry can add to the check is `expect()`, which a write function calls to say what the control will read when that isn't the value it was given. An author needs to know the aircraft, not how sync works.

The time between steps is usually set once for the aircraft, as `pace` under `aircraft`. It's one step a frame unless the profile says otherwise, and an `inc` and `dec` write can set its own.

Some fields are for other parts of Dual Input:

- `variants` picks which versions of the aircraft have the entry. It's applied before the engine gets the profile.
- `notes` is text for pilots.
- `location` and `deadband` guide the hand of the figure that shows a crew member in the cockpit.

## In the code

The fields are listed in `src/engines/profile-engine/src/blocks.rs`, and their types are in `format.rs` beside it. `location` and `deadband` are in `features/avatars.rs` there. The engine takes each entry in with `add_state` in `src/engines/sync-engine/src/state.rs` or `add_event` in `events.rs`. The example is from `tools/test-profiles/aircraft/bksq-baronpro.yaml`.

Older design documents call both `read` and `on` `watch`, and put the two kinds of entry in separate blocks. Today both kinds go under `state:`, for the reasons in [why state and event entries share one block](../decisions/why-do-state-and-event-entries-share-one-block.md).
