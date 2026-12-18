---
title: How does a shadow value work?
about: [sync/engine/shadow-values]
date: 2026-12-15
code: [src/engines/sync-engine/src/state.rs]
---

Dual Input starts from a known value and counts every turn of the control from there. The running count is the shadow value, and it's what the pilots' PCs send each other. It's for a control whose real value the aircraft never shows, such as a speed knob that only says "one click up" or "one click down".

Nothing can check the count against the aircraft, so it's a last resort. As of 2026-12-15, no live profile used one, so it has been tested only without the sim. A profile is the file that says how to sync an aircraft's controls. The format has counting anyway, from its first design on 2026-10-12, so that the first aircraft with such a control doesn't have to wait for a release of Dual Input before its profile can be written.

## An example

The event names here are made up:

```yaml
speed:
  name: Speed
  default: 80
  read:
    inc: K('SOME_AC_SPEED_INC')
    dec: K('SOME_AC_SPEED_DEC')
    wrap: false
    range: [0, 399]
  write:
    inc: K('SOME_AC_SPEED_INC')
    dec: K('SOME_AC_SPEED_DEC')
```

1. Both PCs start at 80, the `default`.
2. One pilot turns the knob up three clicks. Their PC hears three `INC` events, counts to 83, and sends the new value.
3. The other PC is at 80, so it sends its own aircraft three `INC` events.
4. That aircraft reports the three events. The PC counts them, reaches 83, and sends nothing back, because it [recognizes them as its own](how-does-the-engine-tell-a-pilots-change-from-its-own-write.md).

The count moves when the sim reports an event, not when Dual Input sends one.

## What it can count

| Field under `read` | What it does to the count |
| --- | --- |
| `inc`, `dec` | Each event moves it by `step`, which is 1 unless given |
| `set` | The event's value becomes the count |
| `count` | However much a variable changes is added, as for [the Fenix's knob counters](../findings/how-does-the-fenix-read-its-knobs.md) |

At least one of these is needed, and so are `default`, `range`, and `wrap`. The last two make the count stop, or go round, where the aircraft's own value does. An `inc` and `dec` write uses the same `range` and `wrap`, so it can't give its own.

## Getting the start right

Each PC turns its control by the difference from its own count. If an aircraft really starts at 83 and the count says 80, that cockpit stays 3 off, and nothing shows it.

So every counted control is on every pilot's [preflight checklist](what-does-a-pilot-see-of-sync.md), with its `default`, to be set by hand. Turns made before preflight ends aren't counted. Otherwise, turning the knob from 83 down to 80 would take the count to 77, and the knob would be turned back up as the flight started. That fault was found and fixed on 2026-12-15.

## When a count is set again

- **The profile loads:** the count goes back to `default`. That's right if the aircraft has reloaded too. If only the profile was reloaded, as while editing it, the count is wrong for any control that had moved.
- **A pilot joins late:** their PC turns the control from its own count to the pilot flying's, as part of the [catch-up](how-does-a-catch-up-run.md). That's right only if their control started at the `default`, and they aren't shown the checklist, which goes away when preflight ends.
- **The core restarts with the sim still running:** the core, Dual Input's program on the PC, has lost its count. It [copies the pilot flying's](what-comes-back-after-something-goes-down.md) without turning anything, since the control should still be where it was.

## What can go wrong

- **A missed event leaves the count wrong** until the aircraft is loaded again or a `set` event gives it the real value. If it happens on the pilot flying's PC, late joiners copy the mistake.
- **An aircraft that doesn't report an event Dual Input sent** leaves that PC's count behind, so the next change sends the wrong number of steps.
- **A failed write goes unnoticed.** There's nothing to read back, so [the usual check](how-is-a-write-checked.md) is skipped.

If any variable shows the value, read that instead. A control with no steps to count needs an [event entry](how-does-an-event-entry-sync.md).

## In the code

`counted_event`, `counted_variable`, and `shadow_to` in `src/engines/sync-engine/src/state.rs` move the count, and `take` handles a late join or a restart. The rules for the fields are in `src/engines/profile-engine/src/check.rs`: `count` has those under `read`, `entry` the one for `default`, and `finish_write` the one for the write. The test `a_shadow_stays_at_its_default_until_preflight_ends_however_its_control_turns` covers preflight.

## History

- 2026-12-15: Turns counted during preflight too. A pilot who set the knob from 83 to its default of 80 moved the shadow to 77, and the catch-up at preflight's end turned the knob back to 83. Found by a test, before any published profile counted a control.
- 2026-12-15: Only the pilot flying had these on the checklist.
