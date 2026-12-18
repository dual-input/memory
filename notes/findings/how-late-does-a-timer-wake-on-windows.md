---
title: How late does a timer wake on Windows?
about: [architecture/core]
date: 2026-10-21
evidence: measured
seen_on: [Windows 11 Pro 10.0.26200, MSFS 2024 1.9.18.0]
code: [src/apps/core/src/edges/timer.rs, src/apps/core/tests/core.rs]
---

Up to 17ms late through tokio's sleep, and within about 1.5ms on a high-resolution waitable timer. tokio is the async runtime the core runs its sockets on ([why](../decisions/why-does-the-core-run-on-tokio.md)). A waitable timer is a Windows object a thread can sleep on until a deadline, and Windows offers a high-resolution kind of it. A timer that wakes 17ms late can miss a whole frame of the sim at 60 fps, which lasts 16.7ms. So the core's own timers wait on the high-resolution kind, on a thread of their own ([why](../decisions/why-do-the-cores-timers-run-on-a-thread-of-their-own.md)). With them, 1,000 timers came in at most 0.98ms late on a PC running its usual programs, and at most 3.3ms late with the sim in a flight.

## Three ways to wait

p01, a probe we ran on 2026-10-15, timed each way of waiting over sleeps of 1ms to 200ms. It ran four times on our development machine, with the sim closed and the PC otherwise idle, on Rust 1.95.0 and tokio 1.53.2.

- **tokio's sleep, at Windows' default timer resolution,** woke 14.3ms to 14.5ms late at p50 on a 1ms sleep, and 5.5ms to 15.2ms late at p50 across sleeps of 1ms to 50ms. The latest was 16.9ms. That's what a wait for the next tick of a clock ticking every 15.6ms would give, Windows' default tick (our inference). The lateness didn't add up across a chain, though: 40 deadlines 50ms apart, set through `sleep_until`, took 2,001ms to 2,011ms in all.
- **tokio's sleep after `timeBeginPeriod(1)`,** the call that asks Windows for a 1ms tick, which returned 0 for success. In one of the four runs the sleeps then woke 1.3ms to 1.6ms late at p50, and at most 2.8ms. In the other three they woke as late as before. Microsoft documents that "Starting with Windows 11, if a window-owning process becomes fully occluded, minimized, or otherwise invisible or inaudible to the end user, Windows does not guarantee a higher resolution than the default system resolution" ([timeBeginPeriod](https://learn.microsoft.com/en-us/windows/win32/api/timeapi/nf-timeapi-timebeginperiod)). The core has no window a pilot sees, and why one run got the finer tick and the others didn't, we never found out.
- **A high-resolution waitable timer,** made by `CreateWaitableTimerExW` with the flag `CREATE_WAITABLE_TIMER_HIGH_RESOLUTION`, and waited on by one thread, woke 0.14ms to 0.52ms late at p50 on every sleep from 1ms to 200ms, and at most 1.46ms, in all four runs. Microsoft supports the flag from "Windows 10, version 1803" ([CreateWaitableTimerExW](https://learn.microsoft.com/en-us/windows/win32/api/synchapi/nf-synchapi-createwaitabletimerexw)).

## The core's own timers

A timer the core's loop sets fires as an input to the loop ([how an input reaches the loop](../how-it-works/how-does-an-input-reach-the-cores-loop.md)). Its lateness here is that input's stamp less its deadline, so it counts both the timer thread's wake and its push into the loop's queue, which stamps the input. The budget is 2ms late at p99.

The test is `timers_fire_within_2ms_at_p99` in `src/apps/core/tests/core.rs`, a release build of a core with one unit of the test's own. It sets 1,000 timers one after another, each 10ms ahead, as the one before it fires. It runs by hand, since another program's load moves it.

| Run | p50 | p99 | Most | Budget |
| --- | --- | --- | --- | --- |
| 2026-10-20, a PC running its usual programs, not otherwise idled | 158µs | 587µs | 977µs | Met |
| 2026-10-21, MSFS 2024 in a flight with the pilot flying, its process at 6,147 MB of working set | 217µs | 1,068µs | 3,318µs | Met at p99, though the latest missed 2ms |

The second run's core never connected to the sim: the sim was there to keep the PC busy. Both ran on our development machine, whose CPU is an AMD Ryzen 7 7800X3D.

## Evidence

- p01: `experiments/areas/core/p01-edge.mjs`, with its Rust programs in `experiments/areas/core/edge/`, and its four runs in `experiments/areas/core/results/p01-edge-2026-10-15-*.txt`.
- The core's timers: `experiments/areas/core/results/2026-10-20-stage-2-budgets.txt` and `experiments/areas/core/results/2026-10-21-stage-4-budgets.txt`.
