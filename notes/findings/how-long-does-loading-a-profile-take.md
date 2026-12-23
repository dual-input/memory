---
title: How long does loading a profile take?
about: [sync/state-sync, sync/engine/writes]
date: 2026-11-26
evidence: measured
seen_on: [our development machine]
code: [src/features/state-sync/core/src/lib.rs, src/engines/sync-engine/src/script.rs]
---

Loading the Baron 58P's profile holds up Dual Input for about 1 millisecond: 874 to 1,232 microseconds (µs) on 2026-11-28. A pilot can't notice that, but it's right at the limit of 1,000µs that Dual Input sets for handling any one input. A larger profile takes longer: a made-up one with 300 write functions, against the 58P's 18, took about 2,700µs that day.

A profile is the file that says how to read and write an aircraft's controls. The core, Dual Input's program on each pilot's PC, handles one input at a time, so everything else waits while a profile loads. Reading the file from disk and checking it happen in the background beforehand, and aren't in these times.

## What was measured

All of these ran on our development PC, with a simulated sim instead of the real one.

| Date | What loaded | Time |
| --- | --- | --- |
| 2026-10-24 | A made-up profile of 221 KB with 300 write functions, before state sync was built | under 730µs |
| 2026-11-12 | The 58P's profile, in 12 cores' runs | 1,180 to 1,610µs |
| 2026-11-12 to 2026-11-22 | The made-up profile, with state sync, in 3 runs | 5,159 to 5,510µs |
| 2026-11-26 | The 58P's profile, before the two changes below | about 1,500µs |
| 2026-11-26 | The same, after them | 949µs, and at most 940µs in a second run |
| 2026-11-28 | The made-up profile, with state sync, after them, in 2 runs | 2,696 and 2,723µs |
| 2026-11-28 | The 58P's profile, in 11 runs with timers added | 874 to 1,110µs |
| 2026-11-28 | The same, in 10 runs without timers | over 1,000µs in 3 of them, at most 1,232µs |
| 2026-11-28 | The same, later that day | at most 941µs in 5 runs without timers, and 915 to 1,193µs in 3 with them |

The made-up profile's times are each run's slowest input, which the test takes to be the load.

## Where the time goes

The 58P's profile had 183 controls with a value and 41 events when its parts were first timed. The second column of times is from the 11 runs with timers.

| Part of the 58P's load | 2026-11-26, before | 2026-11-28 |
| --- | --- | --- |
| State sync, mostly setting up the [sync engine](../../parts/sync/engine.md) | 860µs | 241 to 315µs |
| Starting to watch the profile's names | 240µs | 226 to 307µs |
| The calls to the sim | 180µs | 198 to 301µs |
| Decoding the profile | 140µs | 114 to 181µs |

Two changes on 2026-11-26 made most of the difference. Both moved work out of the load:

- **Write functions compile when they first run.** These are pieces of JavaScript in a profile that set a control. Compiling the 58P's 18 took 350µs. Now each one's first run takes about 20µs longer.
- **The JavaScript runtime starts ahead of time.** Starting it took 200µs. State sync now does that when the core starts, and again each time a profile unloads, so one is ready for the next load.

State sync also stopped making its own copy of the profile.

## What it shows

- **There's no room to spare.** In 3 of the first 10 runs without timers on 2026-11-28, the load took over 1,000µs. The bench, our automated test setup, allows one such input per run if it stays under 2,000µs, or 10,000µs for the made-up profile. When the load uses that up, any other slow input fails the test.
- **The cost is spread out.** No single part stands out any more, so there's no obvious next thing to move.

## What a pilot waits for instead

- A profile counts as ready for a [catch-up](../how-it-works/how-does-a-catch-up-run.md) 1.5 seconds after it loads, so that every control has been read once.
- A freshly loaded aircraft needs [30 seconds to settle](../decisions/why-does-settling-take-30-seconds.md) before its pilot can press Ready.

## What hasn't been measured

- The load by itself with the real sim running. The slowest input in a session with the real 58P on 2026-11-09 took 4,600µs, during its load, but that was before the changes.
- The load by itself since 2026-11-28, though the code and the profiles have changed since. In 3 runs on 2026-12-03, with the sim running on the same PC, the slowest input took 1,217 to 1,604µs, but the record doesn't say whether that was the load.

## Where to check

`node tools/bench.ts profiles authoring` loads the large profile and the 58P's, and prints each run's slowest input. That input isn't always the load. The program that timed each part wasn't kept in the code, but its patch is in `experiments/areas/profiles/results/2026-11-28-58p-two-clients-case.txt`.

For the engine after the load, see [how fast the sync engine is](how-fast-is-the-sync-engine.md).

## History

- 2026-11-26: It took about 1,500µs, over the 1ms.
