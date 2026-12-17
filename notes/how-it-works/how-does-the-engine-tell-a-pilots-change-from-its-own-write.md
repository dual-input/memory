---
title: How does the engine tell a pilot's change from its own write?
about: [sync/engine/readings]
date: 2026-12-02
code: [src/engines/sync-engine/src/state.rs]
---

It remembers each value it writes to a control until the control reads that value back. A reading that matches a remembered value is the engine's own write landing. One that matches none is normally the pilot's change.

The engine is the sync engine, the part of Dual Input that decides what to send to the other pilots' PCs. The simulator reports that a control moved, but not who moved it. If the engine took its own write for a pilot's change, it would send the crew's change back to them.

## Controls with a value

Each control that syncs has an entry in the aircraft's profile. A value the engine has written to an entry and not yet read back is **pending**. The engine takes each new reading through these checks, and the first that fits decides:

1. **It's the entry's first reading.** The engine keeps it and sends nothing. A write that was [waiting for it](../decisions/why-does-a-write-wait-for-the-first-reading.md) can now go.
2. **It equals the previous reading.** Nothing changed.
3. **It matches a pending value.** The write landed. That value is cleared, and so is every value pending before it.
4. **It's within the entry's [tolerance](how-does-a-tolerance-work.md)** of the last value that counted. The movement is too small to be a change.
5. **It's the value a [waiting write](when-does-a-write-wait.md) is about to set.** Another write caused it, as when turning on altitude hold turns off vertical speed mode.
6. **The entry's write function is still waiting for its value.** The reading is taken as a step on the way there, and [held back](../decisions/why-does-a-reading-on-a-write-functions-way-wait.md).
7. **None of these.** It's a local change. The engine sends it, or [puts the control back](../decisions/why-is-a-following-pilots-change-put-back.md) if this pilot may not change it now. Before preflight ends it does neither.

Check 3 clears older values because readings can skip some. If the engine writes 100, 101, and 102 and the next reading is 102, all three writes are done.

A value stays pending for at most 1.5 seconds after its write's last action. Then the engine [gives up on it](how-is-a-write-checked.md), and a later reading of that value counts as a local change.

A put-back leaves nothing pending. Its reading comes through as a local change, but it normally matches the crew's value, and then nothing is sent or written. If the control landed somewhere else, it's put back again.

## Events

Some entries follow an event, such as a button press, which has no value to compare. When the engine fires one for a crew member, it leaves a **token** for the event the entry listens to. The next time that event is reported, it uses up the token and isn't sent.

These tokens match by name alone. An unused one expires 1 second after the write's last action, because some aircraft never report the event, and an old token would swallow the pilot's next press.

Entries that keep a value by [counting events](how-does-a-shadow-value-work.md) use tokens too, one for each step the engine sends. Each of those expires 1 second after its own step, and one left by setting a variable must match the variable's value as well as its name.

Two related filters catch other reports that aren't a new press: [the same input event reported twice](how-is-an-input-event-reported-twice-filtered.md), and [a side effect the profile says to ignore](how-does-ignore-work.md).

## Why not ignore written values for a while?

That would also ignore a pilot who turns a knob back through the same values a second later. Pending values clear as soon as they're read, within 2 frames for the direct writes that landed when we timed them on six aircraft, so that pilot is heard.

## In the code

`reading` in `src/engines/sync-engine/src/state.rs` holds the checks, in this order. Tokens are in `events.rs` beside it.

## History

- 2026-12-02: Question 6 wasn't asked. A reading on a write function's way went to the crew as the pilot's change, and [two presses of the C172's clock](../findings/what-happens-when-a-write-takes-two-presses.md) left two clocks apart.
- 2026-11-30: Question 4 wasn't asked, since entries had no tolerance, and every reading that matched nothing was a change.
- 2026-11-19: Question 5 wasn't asked, since no write waited for another.
