---
title: Why does a catch-up use the order values were first taken?
about: [sync/catch-up]
date: 2026-10-16
rests_on: []
code: [src/engines/sync-engine/src/state.rs]
---

Because some controls may only work if another one is already on, and this order turns the other one on first. A [catch-up](../how-it-works/how-does-a-catch-up-run.md) brings one pilot's cockpit to the state of the flying pilot's by writing each switch once, so it has to choose which goes first.

## The problem

Imagine an aircraft whose APU master tries to start the APU once, at the moment it's switched on, and needs the battery for it. Written before the battery, the switch would read "on" while the APU stayed off. Dual Input checks a write by reading the switch back, so it would see nothing wrong.

## What it was chosen over

**The order each control was last changed.** This was the simpler choice, because Dual Input already stamps every change to settle [which of two changes wins](../how-it-works/which-of-two-changes-to-one-entry-wins.md). It fails when the pilot flying turns on the battery, then the APU master, then turns the battery off and on again. The battery's last change is now the latest, so the APU master would be written first, with no power.

By the order values were first taken, the battery was "on" before the APU master was, so it goes first and the APU starts.

We chose this order on 2026-10-11. Where controls depend on each other it helps, and where they don't it does no harm, so the choice didn't have to wait for a test of real aircraft.

## Why the order is kept in memory

The first plan was to read the order from the flying pilot's recording of the session. But a recording holds what came into Dual Input, not when the cockpit took each value, so every catch-up would have had to run the sync engine over the whole recording again.

On 2026-10-16 we chose to have each PC remember the times as they happen. The cost is a limit: it remembers the last 16 different values of each control. A lever can pass that, and then counts from when it last returned to its value. We expect no control to depend on a lever's exact position. [In what order does a catch-up write?](../how-it-works/in-what-order-does-a-catch-up-write.md) has the details.

## What we don't know

We haven't found a real aircraft that behaves like the example. The Fenix A320, the one we tried, lit its APU master's light whatever order the switches came in (MSFS 2024, 2026-11-09). So only tests without the sim show the order at work.

Replaying everything the pilot flying did would keep the order too, but it was [turned down for other reasons](why-not-replay-the-session-for-a-late-joiner.md).

## History

- 2026-10-16: The order came from the flying machine's recording. A recording holds what the core took in, not when the cockpit took each value, so every catch-up would have had to run the engine over the whole flight.
