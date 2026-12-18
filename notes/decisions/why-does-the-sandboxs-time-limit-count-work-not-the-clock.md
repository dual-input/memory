---
title: Why does the sandbox's time limit count work, not the clock?
about: [profiles/sandbox]
date: 2026-10-24
rests_on: []
code: [src/engines/sandbox/src/lib.rs, src/engines/sandbox/tests/sandbox.rs]
---

So that a replay of a recorded flight stops a runaway script at exactly the point the flight did, by the same path, with nothing recorded, and so that a healthy script on a busy PC never stops. A profile's scripts, such as its [write functions](../how-it-works/how-does-a-write-function-run.md), run in the [sandbox](../../parts/profiles/sandbox.md), a QuickJS-ng engine inside Dual Input's core, and a time limit stops a call that never ends. Rather than stop it at 100ms by the clock, the sandbox stops it after a fixed count of QuickJS-ng's interrupt checks, which QuickJS-ng makes once every 10,000 of its own ticks, each a jump back in a loop, a branch, or a call. The count is 100, which a write function's own endless loop reaches in about 100ms on our development PC.

The core records every input it takes, and a replay runs a recording through the same build, to find a bug after a flight; it has to do exactly what the flight did ([how is sync tested?](../how-it-works/how-is-sync-tested.md)). A count of checks repeats in a replay of the same inputs, where a clock doesn't.

We decided this on 2026-10-23, in a review of the designs against our rule that every mechanism is weighed against the simplicity it costs, and set the count of 100 on 2026-10-24.

## What it was chosen over

**100ms by the clock, with the count at each stop recorded.** This was the limit before. A clock read on the core's loop is the one place a run and its replay could part with no bug to find. So the sandbox's interrupt handler would call a check that the core's edge, where it meets the outside world, handed it, and that read the clock; and the recording would keep the count of checks at which each stopped call stopped, so a replay stops there too. That's two paths, one live and one in a replay, a hook from the core's edge into the sandbox, and a record of its own in every recording. And a healthy call held up behind other work, on a PC MSFS keeps busy, could still run past 100ms and stop.

Before that, on 2026-10-12, we had already weighed a clock limit close to what a healthy call takes, and turned it down for that last reason: on a busy PC a short call can wait behind other work. So the limit sat far above a healthy call, at 100ms, since a stuck call is a bug and holding up the loop that long costs little.

Counting work answers both: the loop reads no clock, the edge hands the sandbox nothing, a recording holds nothing of the sandbox's, and a healthy write function, which makes under one check, comes nowhere near 100 however busy the PC is. The limit is there for bugs, a loop that never ends, not for timing a healthy call, so the work a call does is the right thing to count.

## What it costs

- **A runaway call on a slower PC holds up the loop longer** before it stops, since its 100 checks take longer there.
- **A loop that does more between ticks runs longer.** How long a check takes turns on what a script does between ticks. An empty loop stopped in 1.7ms, the two endless loops a write function's bug would make in 104.5ms and 130.6ms, and one that builds an object each pass in 248ms. One that kept catching its own out-of-memory error ran about 2.6 seconds, at about 25ms a check, for a reason we haven't traced. Those were measured on our development PC on 2026-10-24, and the rest of the limits are in [what limits does the sandbox hold a script to?](../how-it-works/what-limits-does-the-sandbox-hold-a-script-to.md)

While a call is stuck, everything else on the core's loop waits behind it, which is why the entry whose write function met the limit stops syncing on that PC ([why does a write function at its limit stop its entry?](why-does-a-write-function-at-its-limit-stop-its-entry.md)).

## A replay has to make the same calls

The sandbox counts each call's checks from 0, but QuickJS-ng's count of ticks toward its next check carries over from call to call, and starts at 0 only in a new context. So where a call's first check lands turns on every call into the sandbox since the profile loaded. A replay makes the same calls, since the recording numbers each, and each write function compiles at its first run among them, so each call makes the same checks and a stop lands on the same one.

The tests are in `src/engines/sandbox/tests/sandbox.rs`: `a_run_and_two_replays_count_the_same_checks_in_each_call` runs a set of calls, one of them stopped at the limit, three times and gets the same checks in each call, and `the_time_limit_stops_a_write_functions_endless_loop_in_about_100ms`, run by hand in a release build, shows after a QuickJS-ng update whether 100 checks is still about 100ms. The count is `CHECKS` in `src/engines/sandbox/src/lib.rs`.

## History

- 2026-10-23: The time limit was 100ms a call by the clock, decided on 2026-10-12, and the plan was to record where each stopped call stopped so a replay could stop it there too.
