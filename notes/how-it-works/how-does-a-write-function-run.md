---
title: How does a write function run?
about: [sync/engine/writes]
date: 2026-12-02
code: [src/engines/sync-engine/src/script.rs]
---

It runs once for each value it's given, from start to end, and only then does Dual Input send what it asked for. A write function is a short piece of JavaScript in an aircraft's profile. It sets a control that needs more than one plain write.

This one sets altitude hold on the Baron 58P's autopilot, which takes one event to turn on and another to turn off:

```js
(value) => {
  if (value == state.ap_altitude_hold) {
    return
  }
  write(value ? K('AP_ALT_HOLD') : K('AP_PITCH_LEVELER_ON'))
}
```

## When it runs

It runs on the PC whose cockpit has to change. That's usually another pilot's PC, not that of the pilot who moved the control, but a control that's put back changes on the PC where it was moved. It runs when:

- another pilot's change arrives;
- a [catch-up](how-does-a-catch-up-run.md) brings a different value;
- a control is [put back](../decisions/why-is-a-following-pilots-change-put-back.md);
- [control passes](what-happens-to-the-pilot-flyings-entries-when-control-passes.md) to this PC's pilot, for a control that belongs to the pilot flying and reads something else here;
- a profile's author tries the entry out with the profile extension's Run.

It may have to [wait its turn](when-does-a-write-wait.md) first. It never runs again because something it read has changed.

## What happens, in order

1. **It's compiled, the first time only.** This takes about 20 microseconds.
2. **`state` is brought up to date.** It holds the latest reading of every control the profile reads. If an earlier write by this same function hasn't been read back yet, the function sees the value that write will reach, so a relative turn isn't added twice.
3. **The function runs to its end.** Each `write()` and `wait()` is only noted down.
4. **The whole list is checked.** One bad item, such as a pace that doesn't read as one, fails the run.
5. **The writes go out in the order they were called.** They go together, unless the function spaced them.

## What a function can use

| Call | What it does |
| --- | --- |
| `write(name, value)` | Asks for one action: set a variable, or send an event |
| `.repeat(n)` | Sends that action `n` times, at the aircraft's pace (one a frame unless the profile says otherwise) |
| `.every('2 frames')` | Goes after `.repeat()`, and sets the pace for those repeats |
| `wait('500ms')` | Leaves a gap before the next write. The function itself doesn't pause. A wait with no write after it is dropped. |
| `expect(reading)` | Says what the control will read afterwards, if that isn't the value given. Allowed once in a run. |

Both `.every()` and `wait()` take frames of the sim or milliseconds. Frames keep coming in active pause, so the writes keep going out then too. In a script, a pace takes only its strict spellings, `1 frame`, `<n> frames`, and `<n>ms`, which level 1's declarations give as its type (`Pace` in `src/engines/profile-engine/src/levels.rs`), so any other is TypeScript's error as it's typed. A YAML field's `pace: 40 ms` or `2 frame` loads, and the formatter writes it `40ms` or `2 frames`, but it never reads a script's paces, so `wait('40 ms')` stays an error until the author fixes it.

What the function returns is ignored. It has no access to files, the network, the clock, or random numbers, so [replaying a recording](how-is-sync-tested.md) gives the same result as the flight did.

In an entry that repeats [an event](how-does-an-event-entry-sync.md), the function gets the event's value, or nothing if there was none, and can't use `expect()`.

## While its writes are still going out

Repeats and waits take time, and the crew's later changes wait until the last action has gone. If a newer value arrives for the same control, it waits too, and then the function runs again with the newest value. A newer event replaces the old run at once, so any actions the old run had left are never sent.

## When it goes wrong

| What happens | Result |
| --- | --- |
| It throws an error, or asks for something invalid | Nothing is sent, not even the writes before the error. The write is reported if the control never reads the value, and the next value runs the function again. |
| It runs too long, which is about 100ms on our development PC, or the profile's functions together reach 64 MB of memory | Nothing is sent, and [its entry stops syncing](../decisions/why-does-a-write-function-at-its-limit-stop-its-entry.md) on this PC |
| It doesn't compile | Its entry stops in the same way |
| It finishes without writing | Dual Input still [checks for the value](how-is-a-write-checked.md), and reports the write if the control never reads it |

The last row applies even when a function skips on purpose, because Dual Input can't tell that from a mistake.

## In the code

`src/engines/sync-engine/src/script.rs` runs the function, and `runs.rs` beside it sends and spaces the actions. The limits are in `src/engines/sandbox/src/lib.rs`. The example is from `tools/test-profiles/aircraft/bksq-baronpro.yaml`.
