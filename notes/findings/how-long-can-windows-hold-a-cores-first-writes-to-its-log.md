---
title: How long can Windows hold a core's first writes to its log?
about: [architecture/core]
date: 2026-11-18
evidence: measured
seen_on: [our development machine, 2026-11-18]
code: [src/apps/core/src/log.rs]
---

Up to 49ms. Each time it came within a core's first 13 inputs, while its `log.txt` was new, and the lock on the log waited 0µs, so Windows held the write itself. The core is the Dual Input program on each pilot's PC, and its log is the file each run writes beside its recording ([what it holds](../how-it-works/what-does-the-cores-log-hold.md)). What in Windows held the write is unknown. Antivirus scanning the new file fits, but that's unverified.

Each line was then written on the thread that logged it, so a held write held the core's loop, the one thread that runs all its logic, and can't wait.

## How it showed

The bench is our tests that run whole cores on one PC, each test a scenario with cores named as pilots, such as James and Adam. Its `flight-model` scenario failed its first test on every run on `main` from 2026-11-16 to 2026-11-17, on a handler's budget of 1ms. The first core's slowest input was #7 each time, at 22,910µs to 44,331µs.

Input #7 is the sim's answer to the core's read of the sim's `UserCfg.opt` as it starts, and its handler logs one line. It does the same work in every run, yet only the first core of a scenario file's first test went over 1ms on it, in five runs: `flight-model` run alone after the build, three times after `avatars`, and `cockpit` after `avatars`, in `cockpit-held`. In a later test of the same bench, `profiles-unchanged`, the first core's slowest input was #7 again, at 307µs.

## The diagnostic build

A diagnostic build, an uncommitted patch, logged each input over 1ms with the loop thread's CPU time, from `QueryThreadCycleTime`, and its time writing the log. On 2026-11-18 it ran two `flight-model` benches, which had no stall, and the `cockpit` bench of stage 14b, which had three. Each was spent almost all in writing to `log.txt`:

| Test | Core | Input | Took | On the CPU | Writing the log |
| --- | --- | --- | --- | --- | --- |
| `cockpit-held` | James, the file's first | #7 | 41,455µs | 126µs | 41,409µs |
| `cockpit-late-joiner` | Adam | #13 | 2,676µs | 43µs | 2,652µs |
| `cockpit-pass-during-catch-up` | Adam | #13 | 49,409µs | 45µs | 49,385µs |

Two of the three were in the second core of a later test, where the bench doesn't check the budget, which is why only the first test ever failed. Every other input over 1ms in those runs spent its time on the CPU, and under 25µs writing the log.

## What changed

Stage 2b gave the log a writer thread of its own. A thread that logs sends its line and goes on, and the writer writes the lines in order, so no write to the log holds the loop. [What threads does the core run?](../how-it-works/what-threads-does-the-core-run.md) has it.

## Evidence

`experiments/areas/core/results/2026-11-18-log-write-stalls.txt`: the loop's stats from each failed run's first core, as read from its `log.txt`, and every line the diagnostic build logged.
