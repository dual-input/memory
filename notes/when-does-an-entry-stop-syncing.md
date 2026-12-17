---
title: An entry stops syncing until the next load when every aircraft keeps changing it by itself, or when its write function hits a limit or doesn't compile
kind: how it works
about: [sync/engine/readings, sync/engine/writes]
date: 2026-11-26
code: [src/engines/sync-engine/src/events.rs, src/engines/sync-engine/src/state.rs]
---

A stopped entry sends nothing and skips what arrives, on that PC only, until the profile next loads.
The pilot gets the "Couldn't sync" card, and the core's log gets a line.

**The aircraft drives it.**
A timer or a blinking light in a profile is a mistake that would send a change at every tick.
The sign no pilot makes is that every PC's own aircraft keeps changing the entry, so a PC stops a shared entry or an event entry when both hold:

- Its own aircraft changed it in each of 11 windows of 3s in a row, counted from the first change, so between 30s and 33s after it.
- A change to it from another PC arrived at least once in that time.

A pilot turning a knob changes it on one PC only, and the others only take writes, so this never catches a pilot.
Entries the pilot flying owns are left out, since following machines put them back, and a hand resting on a throttle would trip it.
That means [nothing catches such an entry at runtime](an-entry-the-pilot-flying-owns-can-drift-unnoticed.md).

**Its write function hits a limit.**
[Why it stops rather than failing one write](why-does-a-write-function-at-its-limit-stop-its-entry.md).

**Its write function doesn't compile.**
A function compiles at its first run, so this shows at its first write.
The profile builder refuses such a function, so only a bundle it didn't build can hold one.

A stop also ends what the entry had under way: its run, its pending values, its waiting write, and a change the stream still holds.
If another pilot's change was waiting on that write, it counts as applied, so the stream moves on.

## History

- 2026-11-26: Functions compiled as the profile loaded, so one that didn't compile stopped its entry at the load. Compiling moved to the first run because [a load took 1,500µs](how-long-does-loading-a-profile-take.md).
