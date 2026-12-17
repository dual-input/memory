---
title: How fast is the sync engine?
about: [sync/engine]
date: 2026-10-25
evidence: measured
seen_on: [our development machine]
code: [src/engines/sync-engine/tests/engine.rs]
---

The sync engine takes about half a microsecond for an average call, such as a change arriving. In a test built to be heavy, a change and the frame after it took at most 110 microseconds (µs). A frame at 60 frames a second lasts about 16,700µs, so the engine adds no delay a pilot could notice.

[The sync engine](../../parts/sync/engine.md) is the part of Dual Input that decides what each change in a cockpit means and what to write. Its speed matters because it shares one thread with every other feature in Dual Input's core, the program on each pilot's PC. That thread handles one input at a time, so while the engine works, every other input waits. The core's budget for handling any one input is 1,000µs.

## What was measured

All of these ran on our development PC. A write function is a piece of JavaScript in an aircraft's profile that sets a control.

| What | Time | Measured |
| --- | --- | --- |
| An average call, with 200 controls | 0.45 to 0.46µs | 2026-11-25 |
| The slowest of 3,000 changes, each with the frame after it, where all 300 controls use write functions | 85, 105, and 110µs in three runs | 2026-10-25 |
| Compiling those 300 write functions, all together | 2,040 to 2,300µs | 2026-10-25 |
| Running 100 write functions, in a test program without the engine | about 75µs on average | 2026-10-08 |
| Compiling one write function, at its first run | about 20µs | 2026-11-26 |
| Taking in the Baron 58P's 224 entries as its profile loads | 165µs | 2026-11-26 |

The average covers four kinds of call: a change arriving, its read back, a pilot's own change, and a frame. It's from the best of 7 runs.

A separate 10-minute test ran 100 write functions each time the aircraft's position came in, along with the made-up traffic of a session. The core's one thread was busy 1.32% of the time with no sim running, and 2.01% beside MSFS flying the A350 (2026-11-10). That includes ten deliberate stalls of 100ms.

## What it shows

- **The waits a pilot sees come from elsewhere.** A change can be held for up to 50ms before it's sent, then it crosses the network, and then the sim takes [a frame or two to show it](how-soon-does-a-write-show-in-the-cockpit.md).
- **Compiling was worth moving.** The 58P's 18 write functions took 350µs of its load, so each now compiles when it first runs. [Loading a profile](how-long-does-loading-a-profile-take.md) covers the rest of the load.
- **A broken write function is the one slow case.** One that never ends is stopped after about 100ms, and [its entry stops syncing](../decisions/why-does-a-write-function-at-its-limit-stop-its-entry.md). Every other input waits until then.
- **The engine slows down if it isn't told about frames and readings.** An early version of the 10-minute test left both out, so no write was ever confirmed and the list of unconfirmed writes kept growing. Beside the A350, 12,273 inputs took over 1,000µs, against 942 once the test was fixed.

## What hasn't been measured

- The 300-control test hasn't been recorded since 2026-10-25. The engine has gained rules since, and a function's first run now includes compiling it.
- The engine hasn't been timed alone beside a running sim, only as part of the core's thread.

## Where to check

Run the 300-control test with:

`cargo test -p sync-engine --release --test engine -- --ignored --nocapture an_engine_call_and_compiling`

The 10-minute test is `node tools/bench.ts load 1`, and its engine is set up in `src/apps/core/src/bench/load.rs`. The program that timed the average call wasn't kept.
