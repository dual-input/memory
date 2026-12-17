---
title: "A name sends the value, a toggle flips only on a difference, `inc` and `dec` count steps, and a function sends what it writes"
kind: how it works
about: [sync/engine/writes]
date: 2026-12-03
code: [src/engines/sync-engine/src/runs.rs, src/engines/sync-engine/src/state.rs]
---

| In the profile | Sends | When the cockpit already reads the value |
| --- | --- | --- |
| A name, `L('X')` | One action with the value | Nothing |
| A name with an expression, `K('X', Math.round(value * 16), 0)` | The same, with the expression worked out | Nothing |
| `toggle: B('X_Toggle')` | One action with no value | Nothing |
| `inc:` and `dec:` | One step at a time, the shorter way round when `wrap` is true | Nothing |
| A function | Each `write()` it calls, in call order | Whatever it writes, since it runs anyway, though a catch-up skips the entry |
| `none` | Nothing, ever | |

**Where a value goes.**
A variable is set to it, and an `H:` event carries none.
A `K:` event takes it where `value` stands among its values, or after them.
A `B()` with a value of its own, as `B('UNKNOWN_COVER_PITOT_Set', 1)`, always sends that one.

**Pace.**
Steps go one a frame unless the profile or the entry sets a slower `pace`, in frames or ms.
A function spaces its own with `.repeat(n).every('2 frames')`, and puts a gap between two writes with `wait('500ms')`.
A `wait()` with no write after it is dropped.
Frames are the sim's, which keep coming in active pause.

**Steps count themselves.**
A stepping write starts from the reading, adds each step it sends, and doesn't look at the reading again until its last step.
A reading that lags would otherwise make it step twice.
A new value while it steps aims again from where the count stands.

**What goes pending:**

- a name, a toggle, or an expression: the value wanted
- a stepping write: each step's value
- a function: what it gave `expect()`, or else the value it was given, whatever it wrote

Nothing goes pending for a put-back, a counting entry, or an event entry.

## History

- 2026-11-29: A function said what its entry would read by returning it, from 2026-11-17, and before that it couldn't say. `expect()` took over because returning a reading asked more of an author than someone who isn't a programmer can know.
- 2026-11-29: A `K:` event's written value went before its other values. The SDK lists them the other way round.
