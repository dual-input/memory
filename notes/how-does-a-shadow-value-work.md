---
title: A shadow value starts at the entry's default, moves with each event that turns the control, and nothing can check it
kind: how it works
about: [sync/engine/shadow-values]
date: 2026-12-15
code: [src/engines/sync-engine/src/state.rs]
---

Some aircraft keep a value where no variable shows it.
The profile then names the events that change it, and the engine keeps its own copy:

```yaml
speed:                              # made-up names
  default: 80
  read: { inc: K('SPEED_INC'), dec: K('SPEED_DEC'), wrap: false, range: [0, 399] }
  write: { inc: K('SPEED_INC'), dec: K('SPEED_DEC') }
```

`inc` and `dec` move it a step, `set` takes the event's value, and `count` adds a variable's change.

The value crosses like any other.
A receiving PC steps its control by the difference between its own shadow and the one that came, and each step leaves a token, so its event moves the shadow here without being sent back.

**It's a last resort.**
One missed event leaves it wrong, with nothing to show it, and everyone takes the pilot flying's.

**Preflight.**
It stays at `default` until preflight ends, whatever the pilot turns, because the checklist has every pilot set the control to that value by hand.
Every pilot, not only the one flying: each PC steps from its own shadow, so a follower whose control starts elsewhere ends off by the same amount.

**What resets it:**

- The aircraft loads again: back to `default`.
- The core restarts with the sim still running: it takes the flying machine's value in the catch-up without moving the control, since the aircraft kept what it had.

## History

- 2026-12-15: Turns counted during preflight too. A pilot who set the knob from 83 to its default of 80 moved the shadow to 77, and the catch-up at preflight's end turned the knob back to 83. Found by a test, before any published profile counted a control.
- 2026-12-15: Only the pilot flying had these on the checklist.
