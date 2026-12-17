---
title: Why does an entry the aircraft drives stop syncing?
about: [sync/engine/readings]
date: 2026-10-13
rests_on: [which-input-events-fire-by-themselves]
code: [src/engines/sync-engine/src/events.rs]
---

Because syncing something the aircraft changes by itself, such as a timer or a blinking light, sends a constant stream of changes that no pilot made. Each aircraft already runs its own copy, so nothing is lost by leaving it alone.

Such an entry is a mistake in the aircraft's profile, the file that lists what to sync. It's an easy one to make: on an untouched A220, [21 input events](../findings/which-input-events-fire-by-themselves.md) reported four times a second. Left in, the entry would send a change at every tick, and fill the [replay](../how-it-works/how-does-a-replay-after-a-cut-link-work.md) a pilot gets after a broken connection.

## The test

A PC stops syncing an entry until the profile next loads when both of these hold:

- for at least 30 seconds, its own sim changed or fired the entry at least once in every 3 seconds, not counting Dual Input's own writes;
- at least one change to it arrived from another PC in that time.

The idea is that a pilot moves a control on one PC, while the others only receive it. Changes starting on several PCs at once suggest that the aircraft is doing it.

It was decided on 2026-10-11, and extended to entries for events on 2026-10-13. The 3 and 30 seconds are starting values, to be tuned from recordings of real flights.

## What it was chosen over

- **Relying on the profile's author to notice.** The authoring tool shows every entry live, so a ticking one is visible. But if the author misses it, every crew that flies the aircraft pays for it.
- **Testing only entries with a value.** An event that a gauge fires on a timer would still go out at every tick.

## What it leaves out

Entries that only the pilot flying may change, such as the engine levers, aren't tested. Other pilots' changes to those are [put back](why-is-a-following-pilots-change-put-back.md), and a hand resting on a throttle would look like an aircraft driving it. If the aircraft does drive one of these, only the profile's author can catch it.

## What it costs

- **At least 30 seconds of needless traffic** before the entry stops, and more if no other PC's change to it has arrived by then.
- **A possible false alarm.** The code needs only one change from another PC. A pilot who kept moving a control for 30 seconds, while a crew member changed it once, would stop it too. This comes from reading the code. No such case is recorded.

The pilot sees "Couldn't sync" with the entry's name, and the log gives the reason. [When does an entry stop syncing?](../how-it-works/when-does-an-entry-stop-syncing.md) covers what happens then.

A value that only drifts slowly, such as a gyro or a fuel tank, can sync if its entry has a [tolerance](../how-it-works/how-does-a-tolerance-work.md) wide enough that it rarely counts as a change.

The test is `Driven` in `src/engines/sync-engine/src/events.rs`.
