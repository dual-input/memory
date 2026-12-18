---
title: A write can convert its value on one line
about: [sync/engine/writes]
for: [profile authors]
date: 2026-11-29
commits: [5b5837da]
code: [src/engines/sync-engine/src/script.rs, src/engines/sync-engine/src/runs.rs]
---

Writing a profile, the file that tells Dual Input how to read and set an aircraft's controls, takes less programming. A control whose value only needs converting is now set with one line, where it needed a JavaScript function. Commands that take several values also changed their order, so some lines in older profiles had to be rewritten.

## What changed for authors

- **A line can do the conversion.** `K('KOHLSMAN_SET', Math.round(value * 16), 0)` sets the altimeter's pressure, which that command takes in sixteenths of a millibar. The calculation can use `value` and plain JavaScript. A write that needs another control's value, or sends two things, still takes a function.
- **A function says what will be read back with `expect(reading)`.** Some controls settle on a slightly different value from the one written, as [the Baron 58P's heading bug](../findings/what-does-the-58ps-heading-bug-round-to.md) does, and Dual Input has to know which to [check the write](../how-it-works/how-is-a-write-checked.md). A function used to return that reading, which asked too much of an author who isn't a programmer. `expect()` is only for the functions of state entries, the controls synced by their value.
- **A command's values follow the order in the sim's documentation (the SDK).** The control's value goes where `value` stands in the line, or last if the line doesn't have it. Without `value` in the line, it used to go first.

The last one changed what a line sends if it gives a `K:` event, one of the sim's built-in commands, an index but no `value`. `K('KOHLSMAN_SET', 2)` used to set altimeter 2. It now sends 2 as the setting, and the line for altimeter 2 is `K('KOHLSMAN_SET', value, 2)`.

[What each form of write sends](../how-it-works/what-does-each-form-of-write-send.md) has all the forms.

## What was checked

That day, all 14 test writes in the C172 landed in the sim, the altimeter's line among them. `expect()` wasn't seen landing in the sim: the Baron's checks didn't run, and no C172 function used it any more. The sync engine's own tests cover it.

**Watch for:** a control with an index that gets the wrong value, or the wrong one of two instruments that moves. Its line may still have the old order.
