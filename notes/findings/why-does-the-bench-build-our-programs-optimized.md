---
title: Why does the bench build our programs optimized?
about: [architecture/testing]
date: 2026-10-23
evidence: measured
seen_on: [our development machine, 2026-10-23]
code: [tools/bench.ts, tools/bench/cores.ts, src/apps/core/src/loop_stats.rs]
---

Because without the compiler's optimizations, the core's ordinary work took so much of the 1ms we allow it that a short pause of the PC could push it over, and a timing check failed on code that was fine. Optimized, the slowest thing the core did in the same tests took less than half of the 1ms.

The bench is our automatic test of several Dual Input PCs at once, all run on one PC with a stand-in for the sim. The core is the program it mostly tests, the one that runs beside the sim on each pilot's PC. The core handles one input at a time, such as a message from another PC or a timer, and [everything else waits meanwhile](../decisions/why-does-the-core-run-everything-on-one-loop.md). So each input should take under 1ms, and some of the bench's tests check that.

## What we measured

We ran the session's tests, and compared the slowest input in the one that takes two pilots through [preflight](../how-it-works/how-does-preflight-work.md)'s countdown:

| Build | Slowest input | Inputs over 1ms |
| --- | --- | --- |
| Without optimizations, four runs | 1,077µs to 1,505µs | At least one in every run |
| As a release is built | 405µs | None |
| Optimized, with a development build's checks | 477µs | None |

Without optimizations, it wasn't always the same input. In the first run, it was a joiner's core taking the host's first message. In the other three, it was a round of updates to the apps, which the core sends every 50ms.

The runs showed work worth saving, and we changed two things. The network keeps the public half of its session key instead of working it out again each time, and updates to the apps are written straight to text. The test still failed after both.

## Why it failed anyway

The rounds of updates usually took 300µs to 650µs without optimizations. That leaves little room, and something else was adding time: a step that normally takes about 20µs took 568µs to 604µs in three of the inputs we logged.

We take that for Windows pausing the core's thread partway through an input. The core measures an input by the clock on the wall, which can't tell a pause from work. This is unverified: a trace of when Windows switches threads would settle it.

## What the bench does now

- **Its tests run a build of their own,** `release-with-checks`. It's optimized like a release, and keeps a development build's checks for number overflows and broken assumptions. After a change to one file, it rebuilt in 6 seconds.
- **A core may go over 1ms once in a test,** if that input stays under 2ms. Even optimized, one of 15,558 inputs in a run of the whole bench took 1,049µs, on a core that was busy 0.19% of the time. Code that's slow every time still fails. The test that loads a large profile allows its one slow input up to 10ms.
- **That leaves a gap:** code that runs only once in a test and takes 1ms to 2ms passes, though no pause caused it. On 2026-11-18, every core we logged went over once that way, at 1.1ms to 1.6ms, with its thread working the whole time. It was taking in the result of a background job. We left the allowance as it was. Those runs also showed [Windows holding a core's first writes to its log](how-long-can-windows-hold-a-cores-first-writes-to-its-log.md), which has been fixed since.
- **On GitHub, a missed time is only reported,** since the machines there share their CPU with other jobs.

A few things are built exactly as pilots get them, because the bench measures what they take: the core in `node tools/bench.ts load`, which [plays a busy flight into it](does-the-cores-loop-keep-up-with-a-busy-flight.md), the desktop app, and the MCP server, which connects AI tools to Dual Input.

## Where to check

- `experiments/areas/session/results/2026-10-23-handler-timing.txt` has the runs: 1 to 4 without optimizations, 5 as a release, 6 on the bench's own build, and 7 the whole bench on it. The change that logged each step's time wasn't kept.
- `experiments/areas/core/results/2026-11-18-log-write-stalls.txt` has every input over 1ms in the later runs, with the time its thread was working.
- `buildBench` in `tools/bench.ts` picks the build, whose settings are in the `Cargo.toml` at the root of Dual Input's repository. `checkHandlers` in `tools/bench/cores.ts` is the check of the 1ms, from the numbers `src/apps/core/src/loop_stats.rs` logs as a core exits.
