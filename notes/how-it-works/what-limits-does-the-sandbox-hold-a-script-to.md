---
title: What limits does the sandbox hold a script to?
about: [profiles/sandbox]
date: 2026-10-24
code: [src/engines/sandbox/src/lib.rs, src/engines/sandbox/tests/sandbox.rs, src/engines/sync-engine/src/lib.rs]
---

Four: 64 MB of memory for each profile's runtime, a time limit of 100 of QuickJS-ng's interrupt checks in each call, which a write function's own endless loop reaches in about 100ms on our development PC, 1 MB of stack below each call, and 4 KB for one entry's value as it's sent. A profile's scripts, such as its [write functions](how-does-a-write-function-run.md), run in the [sandbox](../../parts/profiles/sandbox.md), a QuickJS-ng engine inside Dual Input's core, and these limits stop a script that runs away.

The limits are for bugs, a loop that never ends or an array that never stops growing, not for bad actors. What a script can reach already stops those: it has no files, no network, and no clock ([what JavaScript does a write function get?](what-javascript-does-a-write-function-get.md)). Without the limits, an endless loop would stop every write from that profile, since the core runs every feature on one loop, and a runaway allocation could run the PC short of memory, with the sim the likeliest thing to crash.

Each loaded profile gets one runtime of its own, and each load a new one, so a profile that reloads starts with a clean runtime. v1 has no plugins, so there's no second runtime beside it.

| Limit | Value | Set in |
| --- | --- | --- |
| Memory | 64 MB for the runtime | `MEMORY` in `src/engines/sandbox/src/lib.rs` |
| Time | 100 interrupt checks in one call | `CHECKS`, beside it |
| Stack | 1 MB below the call's entry into JavaScript | `STACK`, beside it |
| One entry's value | 4 KB, as sent | `MOST_BYTES` in `src/engines/sync-engine/src/lib.rs` |

What happens to an entry whose write function meets the time or memory limit is the [sync engine](../../parts/sync/engine.md)'s: it stops syncing on that PC for the rest of the load. [Why does a write function at its limit stop its entry?](../decisions/why-does-a-write-function-at-its-limit-stop-its-entry.md) has why, and [when does an entry stop syncing?](when-does-an-entry-stop-syncing.md) what stopping means.

## Memory

**Why 64 MB:** QuickJS stopped a runaway allocation at this limit in 88ms, with the host running on, while an idle runtime held 0.9 MB, and a profile's state should take a few MB at most. Those figures are from our development PC on 2026-10-08, in a host doing nothing else, and the few MB is an estimate.

**What a script meets:** QuickJS-ng throws "out of memory", as an `InternalError`. A script can catch it, and then the sandbox never learns it met the limit. We accept that, since the limits are for bugs: a script that catches the error and keeps allocating meets the time limit instead, though only after a few seconds. In stage 12's timing run such a loop took about 25ms a check, against about 1ms for a write function's usual loop, so it stopped after 2.6 seconds. We haven't traced why its checks take that long.

QuickJS-ng reports the memory limit in three ways, and the sandbox reads all three as the limit (`failure` in `lib.rs`):

- "out of memory";
- "out of memory in regexp execution", when a regex's own stack outgrows the limit;
- `null`, thrown in place of an error when even the error object doesn't fit, as with a runaway of small objects.

So a script's own `throw null` reads as the memory limit too, and stops its entry.

## Time

**Why 100 checks:** QuickJS-ng checks for an interrupt once every 10,000 of its ticks, each a jump back in a loop, a branch, or a call, so how long a check takes turns on what the script does between ticks. The count is set so the two endless loops a write function's own bug would make, one that steps past its value and one that writes forever, each calling a name and `write()` each pass, stop in about 100ms: 104.5ms and 130.6ms in stage 12's timing run of 2026-10-24. An empty loop stopped sooner, in 1.7ms, and one that builds an object each pass later, in 248ms. A slower PC takes longer to reach the count.

That's far above what a healthy call takes: a healthy write function makes under one check, and 100 write functions ran in 75µs. So no healthy call meets the limit, even on a PC the sim keeps busy, and a stuck call, which is a bug, holds up the inputs behind it on the loop for no longer than that. The limit counts work, not the clock, so a replay of a recorded flight stops a call at the same check ([why does the sandbox's time limit count work, not the clock?](../decisions/why-does-the-sandboxs-time-limit-count-work-not-the-clock.md)).

**What a script meets:** QuickJS-ng stops the call with an error that no `catch` or `finally` in the script sees. The call fails even if Dual Input's own code around it caught that error. The runtime runs on, and the next call works, with whatever the stopped call had changed in the context kept, as it is in a replay.

## Stack

**Why 1 MB:** it's QuickJS-ng's own default, and the sandbox pins the stack's top where each call enters JavaScript, so a recursion stops at the same depth however deep in Dual Input's own stack the call came from, live and in a replay. In a release build, 1 MB held a recursion 296 calls deep. The loop's thread has room for it below every call.

**What a script meets:** a `RangeError`, which a script can catch. One it doesn't catch is an error like any other a script throws, so that write fails and the entry goes on syncing.

## One entry's value

**Why 4 KB:** numbers and switches never come near it, and the largest value we know of, the KNS-81's 10 waypoints, would be a few hundred bytes, an estimate. A whole cockpit change, naming its entry and two pilots in full, took 84 bytes. The sync engine holds this limit, not the sandbox: it checks each text value it read from the sim before sending it to the crew.

**Nothing caps the state object,** the values a write function reads in `state`, since a profile's entries are fixed when it loads and each value is bounded.

**What happens at it:** a value over 4 KB isn't sent, and the entry is flagged. The next value is tried as usual, so the entry doesn't stop.

## The builder isn't the sandbox

The profile builder runs TypeScript's compiler in QuickJS-ng too, but in a runtime of its own, not the sandbox, since these limits and the missing clock are for profiles' scripts, not our own compiler. Its limit is 128 MB, on a thread of 8 MB (`MEMORY` and `STACK` in `src/engines/profile-build/src/lib.rs`); [how does the builder build a bundle?](how-does-the-builder-build-a-bundle.md) has the rest.

## How we know

Each limit has a test in `src/engines/sandbox/tests/sandbox.rs`: an endless loop stops at the time limit, which a `catch` and a `finally` don't see, and the next call runs; a growing array, a runaway of small objects, and a regex whose stack outgrows the limit each stop at the memory limit; a recursion stops at the same depth from two depths of the stack; and a run and two replays make the same checks in each call. The timings come from a test run by hand in a release build, `the_time_limit_stops_a_write_functions_endless_loop_in_about_100ms`, which shows after a QuickJS-ng update whether 100 checks is still about 100ms.

## History

- 2026-10-24: The sandbox read only "out of memory" as the memory limit. Stage 12's code review found that a runaway of small objects threw `null`, which read as a script's own throw, so the sync engine would have run the function again at the next value rather than stop its entry.
- 2026-10-24: A script that caught "out of memory" and kept allocating was expected to meet the time limit at about 100ms, like any loop. Stage 12's timing run found it took 2.6 seconds.
- 2026-10-23: The time limit was 100ms by the clock. It moved to a count of checks so a replay stops a call where the flight did.
