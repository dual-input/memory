---
title: Why do names only name?
about: [profiles, sync/engine/writes]
date: 2026-10-12
rests_on: []
code: [src/engines/profile-engine/src/names.rs, src/engines/profile-engine/levels/1/declarations.d.ts, src/engines/sync-engine/src/script.rs]
---

So that the sync engine sees every write a profile makes. In a profile, a name such as `L('SWITCH_FUEL_PUMP_1_1')` only says what something in the sim is. It reads nothing and sets nothing. The one call that acts is `write()`, and each `write()` hands the engine one action, which the engine then carries out.

This write function, from the L-1011, moves a fuel pump. A click on the pump's switch flips the variable and fires `H:FUEL`, and the flight engineer's script acts only on `H:FUEL`, so the function does both:

```js
(value) => {
  write(L('SWITCH_FUEL_PUMP_1_1'), value)
  write(H('FUEL'))
}
```

Each line is one action the engine knows about before anything reaches the sim. [Functions](https://docs.dualinput.app/profile-authors/functions) teaches authors how to write them.

## What seeing every write gives the engine

Because the engine holds each action, it can:

- **Know its own writes.** When the switch reads back the new value, the engine knows it [came from its own write](../how-it-works/how-does-the-engine-tell-a-pilots-change-from-its-own-write.md), not from a pilot's hand, so it doesn't send it back to the crew.
- **Pace them.** Steps go out at the aircraft's pace, one a frame unless the profile says otherwise.
- **Put them in order** with the rest of the crew's changes, and [hold a write](../how-it-works/when-does-a-write-wait.md) while it has to wait.
- **Cut a stepping write short** when a newer value for the same control arrives.
- **Check the control** [after the write](../how-it-works/how-is-a-write-checked.md), knowing what it wrote.

Tools see the same names. The profile extension, with the aircraft loaded, shows the live reading of each name a `read:` or `on:` line holds, or the error reading it gave, and marks an `O()` name whose path names no component.

## Why authors write no calculator code

Calculator code, the sim's own scripting language, is a line of text the sim runs. A write hidden in one can't be paced, put in order, or recognized as the engine's own, because the engine would have to understand the code to know what it writes. FS Copilot, an earlier shared-cockpit program, builds its profiles on it: 15,933 of the 26,533 entries in its profiles, 60%, write through calculator code the format generates. We counted that in our earlier work on FS Copilot's profiles, on 2026-08-25.

Our own module, which runs inside the sim, still sends events and presets as calculator code, since that's [the one way that worked for all three kinds](why-do-events-and-presets-go-as-calculator-code.md). That doesn't undo this decision: the module builds each line itself from a name and a value the engine already holds, and no profile's code runs there. An author still writes `K('COVER_SET', 2, value)`, never the code.

Because a name is written into that code, the format refuses one that could change the code's meaning. A name a profile sends, by any form of write, fails with `sent-name` when it's empty or holds anything but letters, digits, and `_ - . : [ ]`: in a field, the load fails, and in a write function, which builds its names as it runs, the sync engine fails that run. A `K()` name that starts with a count of values, as `'2:COVER_SET'`, fails too, since our module works out the count, and one the author wrote would go stale when they added a value.

## What a name does inside a write function

Since a name never reads, a write function can't read the cockpit through one. Inside a function, `L('X')` names the variable for a `write()`, and isn't its value. A function reads `state` instead, the latest reading of each of the profile's state entries. A control the function needs, but that doesn't sync, gets an entry of its own with `write: none`. A function that reads a key no entry has fails TypeScript's check, so the profile doesn't load.

A write line with a calculation, such as `write: K('KOHLSMAN_SET', Math.round(value * 16), 0)`, is still only a name. Its calculation can use `value` and JavaScript's own names, such as `Math.round`, but not `state`, `write()`, or another name, so a write that needs any of those is a function.

## Only `write()` writes

The other calls a function can make change when or what is checked, and never send anything themselves:

- **A run's writes go out together, in the order they were called.** Two writes to one variable in one frame landed in the order sent on six aircraft. Whether an aircraft sees writes to two different targets in order is [still open](../items/do-writes-to-two-variables-keep-their-order.md).
- **Only a chain spaces them.** `write(K('HEADING_BUG_INC')).repeat(steps)` sends the event `steps` times at the aircraft's pace, and `.every('2 frames')` after it sets that chain's own. `write()` offers only `.repeat()`, and `.repeat()` only `.every()`, so the editor's completion shows what can come next.
- **`wait()` leaves a gap** between the writes before it and the ones after, as for a button held down. It was added on 2026-12-02.
- **`expect()` says what the control will read** once the writes land, when that isn't the value given.

[How does a write function run?](../how-it-works/how-does-a-write-function-run.md) follows a run from start to end.

The design had room for an aircraft's plugin, a piece of code Dual Input would run for one aircraft, to offer write methods of its own. The engine would call each one as one action, as it calls `write()`. Dual Input has no plugins yet.

## What it costs

An author who knows calculator code from FS Copilot can't paste it in. Each write has to be put in the calls Dual Input defines, and a control that takes more than one action needs a function.
