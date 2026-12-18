---
title: Why must every entry say how it writes?
about: [profiles, sync/engine/writes]
date: 2026-10-25
rests_on: []
code: [src/engines/profile-engine/src/check.rs, src/engines/profile-engine/src/blocks.rs]
---

Because a forgotten line should stop the profile loading, not quietly change what an entry does. An entry is the part of a profile that syncs one control. Each has a `write`, which says how to change the control in another pilot's cockpit, even when it writes the very variable it reads. An entry that's only read says so, with `write: none`. A `write` that steps a knob, and a `read` that counts one, must also say `wrap`, whether the control goes round:

```yaml
heading_bug:
  name: Heading bug
  read: A('AUTOPILOT HEADING LOCK DIR', 'Degrees')
  write:
    inc: K('HEADING_BUG_INC')
    dec: K('HEADING_BUG_DEC')
    wrap: true
    range: [0, 359]
```

We decided both on 2026-10-12. [Reading and writing](https://docs.dualinput.app/profile-authors/reading-and-writing) shows authors each form.

## `write`

The first design let an entry leave `write` out, and an entry without one was only read. A forgotten `write` would then make an entry that reads the control, compares the cockpits, and never moves anything, with nothing to say so until a pilot noticed. With `write` required, a missing one is a load error, and `none` is something an author chose.

`none` is for a state entry, one for a control with a value. With it, the PCs [compare their values](../how-it-works/what-does-each-form-of-write-send.md) and log a difference, and a write function can read the value through `state`. An event entry repeats a press in the other cockpits, and its `write` is what they do, so on an event entry `none` fails the load.

### Never writing what an entry reads

Dual Input never falls back to writing an entry's `read`, because the name a control is read by is seldom the one that sets it. In FS Copilot's community profiles, 9,673 setters write a different name than they read, against 701 that write the same one. We counted that in our earlier work on FS Copilot, an earlier shared-cockpit program, on 2026-08-29.

The Baron 58P's battery is one: it reads as `B('ELECTRICAL_Battery_1')`, but a write of that name left the battery as it was, while `B('ELECTRICAL_Battery_1_Toggle')` flipped it. A fallback would be wrong most of the time, and wrong quietly, since the write would go out and the switch wouldn't move. So an author writes the name out a second time when it really is the same.

## `wrap`

A stepping `write`, with `inc` and `dec`, turns the difference between two values into that many steps. If `wrap` were optional and left out, a heading bug crossing north, from 359 to 0, would step 359 times the long way round. So the checker refuses a stepping write without it, and its error asks the question an author has to answer: "Does this control go from its top straight back to its bottom, like a heading (`wrap: true`), or stop at its ends (`wrap: false`)?"

- **With `wrap: true`, `range` is required,** so the steps can go the shorter way round.
- **With `wrap: false`, `range` is optional,** and the steps stop at its ends if there is one.

A [shadow value](../how-it-works/how-does-a-shadow-value-work.md) is a value Dual Input counts for itself, from the events that move a control it can't read. Its counting `read` needs both `wrap` and `range`, because the count has to stop, or go round, where the aircraft's does. A count that went on past the top of a speed the aircraft holds at its top would stay wrong, and every other cockpit would take its value.

An entry that counts steps its `write` by the count's own `wrap` and `range`, since the shadow value is where that write starts and ends. A stepping write on such an entry that gives its own fails the load.

`wrap` and `range` go only in a map that steps or counts.

## What an event entry's `write` can't be

An event has no value in the cockpit to compare or to step from, so since 2026-10-25 the checker refuses two forms on an event entry, each with an error that says what to write instead:

- **A `toggle`** could only send its event, which a name on its own does, as `write: K('TOGGLE_BEACON_LIGHTS')`.
- **A stepping map** has nothing to step from. A value the aircraft keeps out of sight is a state entry that counts into a shadow value, and an event that carries a count of steps takes a write function.

## What it costs

Many entries carry a line that only repeats the one above it, such as `write: L('var_FUEL_Switch_Pump_2')` under a `read:` of the same name, as the Baron 58P's fuel pumps do.

## History

- 2026-10-25: An event entry's `write` could be a `toggle` or a stepping map. Such an entry loaded, and failed each time it ran.
