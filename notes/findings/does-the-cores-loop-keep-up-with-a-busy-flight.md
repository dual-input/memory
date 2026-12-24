---
title: Does the core's loop keep up with a busy flight?
about: [architecture/core]
date: 2026-11-10
evidence: measured
seen_on: [MSFS 2024 1.9.18.0, Black Square Baron 58P 0.1.1, iniBuilds A350]
code: [tools/bench/load.ts, src/apps/core/src/loop_stats.rs]
---

Yes, with room to spare: it was busy at most 2.01% of one CPU core, against a budget of 20%, and at p99 an input waited under 1ms in the queue before the loop took it. That held with a profile's 100 write functions running on every flight-model input, beside the sim flying a busy airport. The core is the Dual Input program on each pilot's PC, and its loop is the one thread that runs all its logic, one input at a time from one queue ([why one loop](../decisions/why-does-the-core-run-everything-on-one-loop.md)). If it fell behind, every input, from the sim, the crew, or an app, would wait.

The budgets it was held to are the design's, and `tools/bench/load.ts` checks them:

| What | Budget |
| --- | --- |
| An input's wait in the queue, at p99 | 11.2ms, within one sim frame |
| The loop's busy share | Under 20% of one core |
| A replay | Under 360s for each hour of the run |

## The load

Every run played one capture. p10, a probe of 2026-10-16, recorded every input the core of a busy flying PC would take in. It was on MSFS 2024 1.9.18.0 in the Black Square Baron 58P, version 0.1.1 of its package, at EGLL with AI traffic on, taxiing and flying around the airport for 600s. That PC also hosted the session's traffic, so the capture held AI aircraft within 200km and ground vehicles within 5km every 500ms, along with the flight model and the camera every sim frame and 298 of the aircraft's variables as they changed. Its sizes are in [how big is a recording?](how-big-is-a-recording.md). Beside the capture, each run fed made-up inputs at a session's rates: cockpit changes, avatar poses, panel messages, ATC audio frames, cursor reports, timers, job results, and a stop of 100ms, as a write function at its 100ms limit holds the loop: nine in p10's 600s, and one a minute in the bench's runs.

## Three runs

**p10's own loop, 2026-10-16.** A loop of the probe's, built to the core's design, took the capture at its own pace for 600s, with the made-up inputs beside it and 100 write functions run in QuickJS-ng on each flight-model input. It handled 385,929 inputs, 643 a second, and was busy 0.5% of the time. An input waited 11µs in the queue at p50, 92µs at p99, 53.7ms at p99.9, and 100ms at most, the stops holding back whatever was behind them. A flight-model input took 98.7µs on average to handle, and 2.97ms at most. It replayed its recording twice, in 1.8s and 1.9s, 331 and 324 times faster than it ran, and in both, the hash of all 1,929,091 outputs matched the live run's.

**Stage 3's bench, 2026-10-20.** The real core, in its release build, played the capture six times over, an hour in all, at 732 inputs a second, with the link's made-up inputs at 140 a second. In place of write functions, each flight-model input held the loop for 98.7µs, p10's average.

- Over 2,636,127 inputs, they waited 14µs at p50, 87µs at p99, 69.6ms at p99.9, and 100.1ms at most. The loop was busy 0.50% of the time.
- 60 inputs took longer than 1ms, and each was a 100ms stop.
- In two of the 60 minutes, a stop landed on a burst of traffic's records, about 300 that come together every 500ms, and held 1% of that minute's inputs behind it, so those minutes' p99 was 90.1ms and 47.1ms. Every other minute's p99 was at most 1.1ms. The budget holds over the run, so the report shows the worst minute with no budget of its own.
- The replay matched every checkpoint in 17.2s, and held every input the loop handled.
- 10 minutes more on the final code, once a review had the busy share cover the whole of each input, its recording and its outputs too: 439,359 inputs, 17µs at p50 and 99µs at p99, busy 0.65%, 10 inputs over 1ms, each a stop, and a replay at 17.3s an hour. Every input was in the recording in order, though the playback, the timer thread, and tokio's jobs pushed at once.

The same day the bench killed a core, in a scenario of its own, which is in [why does the writer keep one zstd frame flushed each second?](../decisions/why-does-the-writer-keep-one-zstd-frame-flushed-each-second.md).

**With state sync, 2026-11-10.** State sync's engine, with 100 real write functions, ran on every flight-model input in place of the fixed hold, in two runs of the capture played once:

| Run | Queue wait, p99 | Busy | Inputs over 1ms, but the 10 stops | Replay |
| --- | --- | --- | --- | --- |
| Beside MSFS 2024 flying the iniBuilds A350 at a busy airport with traffic, in focus, its frame rate locked, DLSS frame generation on | 639µs | 2.01% | 641 | 50s an hour |
| No sim running | 119µs | 1.32% | 1 | 36s an hour |

Both kept all three budgets, and every input was recorded in order. With no sim, the one input over 1ms beside the stops took 1,137µs in the run's first minute: it loads the engine and compiles its 100 write functions, which a pilot's core pays as a profile loads. The night before, beside the A350 out of focus, the queue's wait at p99 was 1.2ms, and 942 inputs took over 1ms. The A350 was there only to load the PC, since the capture gives the core its work. A heavy sim in focus takes the CPU as a pilot's does, and the 58P loads the sim too lightly to show that (user, 2026-10-25).

The inputs over 1ms beside the sim come from the sim's share of the CPU, not from the core's work. The loop's stats time an input by the wall clock, which counts the turns Windows gives the sim while the loop's thread waits for one.

## In a real flight

In [the first flight with friends](does-a-following-aircraft-move-smoothly-between-two-real-pcs.md), on 2026-11-11, both cores stayed far inside the budgets. The two pilots flew and followed in turn, so it also shows a following pilot's PC, whose inputs come mostly from the crew and which none of the runs above played:

| PC | Busiest minute | Inputs in that minute | The longest wait of any minute, p99 | Logged |
| --- | --- | --- | --- | --- |
| The host's | 1.67% | 34,494 | 87µs | 48 minutes |
| The joiner's, our development PC | 0.89% | 17,188 | 479µs | 45 minutes |

## What hasn't been tried

**The full load at a high frame rate.** The sim ran at 22.5 to 29.8 frames a second in the capture, and the 100 write functions run once for each frame. At 90 frames a second, that's three to four times the work. If the loop's share grew in step, it would be busy about 8% of the time, still inside the budget (inference). The real flight's logs don't give its frame rate.

## What it changed

On a quiet PC, the bench holds each input to a handler's 1ms, but the stops and the input that loads the engine. Beside the sim, the queue's wait alone judges the loop, and the inputs over 1ms are reported with no budget. `tools/bench/load.ts` checks whether the sim runs and reports so.

## Evidence

- p10: its loop is `experiments/areas/architecture/recording/loop/`, and its runs are in `experiments/areas/architecture/results/p10-*-2026-10-16-13-52-24.*`.
- Stage 3: `experiments/areas/core/results/2026-10-20-stage-3-bench.txt`, each run's report and every minute's stats.
- With state sync: `experiments/areas/core/results/2026-11-10-loop-under-load.txt`, each run's report.
- The real flight: the lines "the loop's stats" in `2026-11-11-flight-with-friends-pilot-b-core-log.txt`, the host's, and `2026-11-11-flight-with-friends-pilot-a-core-log.txt`, the joiner's, in `experiments/areas/flight-model/results/`.
