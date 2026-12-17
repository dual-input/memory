---
title: In what order does a catch-up write?
about: [sync/catch-up]
date: 2026-10-16
code: [src/engines/sync-engine/src/state.rs]
---

A [catch-up](how-does-a-catch-up-run.md), which brings one pilot's cockpit to the state of the flying pilot's, writes each switch and knob in the order the flying cockpit first took the value it holds now.

Say the pilot flying turned the battery on, then the APU master, then turned the battery off and on again. The battery first read "on" before the APU master did, so the battery is written first, even though it was also the last one touched. [Why does a catch-up use the order values were first taken?](../decisions/why-does-a-catch-up-use-the-order-values-were-first-taken.md) has the reason.

## Where the order comes from

Each PC's sync engine remembers, for every entry (one synced thing, such as the battery switch), when its own cockpit first took each of the last 16 different values. The flying pilot's PC sorts its answer by those times.

- **Values held since the profile loaded go first.** The first reading counts as taken at the load. Entries with the same time keep the order the profile lists them in.
- **More than 16 values:** an entry that returns to a value it has forgotten counts from that return. This affects levers and knobs, not switches, which have only a few values.
- **Values that drift:** each new reading is a new value, even within the entry's [tolerance](how-does-a-tolerance-work.md), so a drifting entry goes near the end.

The memory starts again when the profile loads. Every PC keeps its own, so a pilot who takes control already has one.

## How the writes go out

The PC that's catching up goes through the list in order and skips what its cockpit already matches.

- **Writes that set a value** go out at once, one after another.
- **Writes that first look at the cockpit** wait while another entry's write hasn't shown in the cockpit yet. These are toggles, knobs turned in steps, and write functions, the small scripts in a profile. Every write after a waiting one waits behind it, so the order holds. [When does a write wait?](when-does-a-write-wait.md) has the full rule.

A write that never lands holds those behind it until its check gives up, 1.5 seconds after it was sent. Once it has gone out, a write to something only the pilot flying may change, such as the trim, holds up nothing.

Two things can break the order:

- An entry with no reading yet is written when [its first reading](../decisions/why-does-a-write-wait-for-the-first-reading.md) arrives, and the others don't wait for it.
- Knobs turned in steps, and write functions that pause or repeat an action, take several frames, so a write that sets a value can go out before one has finished.

## What's unproven

Dual Input sends the writes in order, but we haven't tested whether an aircraft sees writes to two different variables in that order. Two writes to the same variable in one frame did land in order on all six aircraft we tried (MSFS 2024, 2026-10-05), and so did two different autopilot events sent together in the Baron 58P (MSFS 2024, 2026-11-19).

Variables and events reach the sim by different routes, and whether the sim always keeps the order between the two is unverified. In the L-1011, a fuel pump switch's write followed by its event worked (MSFS 2024, 2026-11-10).

The code is in `src/engines/sync-engine/src/state.rs`: `took` keeps the history, `give` sorts, and `write` and `release` decide what waits. The test `catch_up_writes_in_the_order_the_flying_machine_first_took_each_value` runs the battery example.
