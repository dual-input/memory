---
title: What does the core's log hold?
about: [architecture/core]
date: 2026-11-18
code: [src/apps/core/src/log.rs, src/apps/core/src/loop_stats.rs, src/apps/core/src/lib.rs]
---

Each decision of the core's that a pilot could notice, with its reason, and once a minute how well the core's loop kept up. The core is the Dual Input program on each pilot's PC. Each run of it writes one log, `log.txt`, in the run's own folder beside the run's [recording](../../parts/architecture/recording.md), and every line carries the input the loop was handling when it was written, so the log and the recording line up.

## How a line is written

The loop's crates log through the macros of `tracing`, a Rust logging library, and the core's own subscriber in `src/apps/core/src/log.rs` turns each event into a line. A line written while the loop handles an input starts with that input's stamp and sequence number, and the unit whose handler is running, as `81236512µs #5512 [session]`. A line from any other thread starts with the time it was written, as `81236515µs`. A thread that belongs to no run logs nothing.

A log line is neither one of the loop's outputs nor part of the outputs' hash that a replay checks, and no handler reads it. So a replay can log at a raised level, adding lines the live run never wrote, and still replay exactly.

## What each unit logs

At info, each unit logs every decision a pilot can notice, with why: control passing, a control that couldn't be set, a link lost, each step of a catch-up. A switch that synced as it should gets no line. When a pilot reports a problem, the run's `log.txt` is the first thing we ask for, and the recording only when the log isn't enough ([why the pilot sends it by hand](../decisions/why-does-a-pilot-send-a-bug-report-by-hand.md)), so the log has to tell the story alone.

## The level

A live run always logs at info: `live` in `src/apps/core/src/lib.rs` sets it, and no setting changes it, though the old design had it as one. A replay logs at info too, unless it's given another level, as `dualinput-core replay <recording> --log debug`, with `error`, `warn`, `info`, `debug`, or `trace`. Raising the level on a replay is how we see more of a run than its log showed.

## The 16 MB cap

A live run's log stops at 16 MB (`CAP` in `log.rs`). At that point it writes one line, `log.txt reached 16 MB, so it drops every later line but a panic's`, and drops every later line except the panic hook's, which a crash needs most. A replay's log has no cap, since a replay is where we raise the level.

- **Why a cap:** the core deletes old runs only when it starts, so without one, a storm of lines could fill the disk within a single session. At 16 MB, one 150-byte warning every sim frame at 60 fps takes about 30 minutes to fill it (arithmetic).
- **Why it keeps the first lines rather than the newest:** the newest would lose the run's start, with its build and its settings, and a storm's first lines, which show what set it off. The recording holds the rest.

## The log's writer

No thread that logs waits on the disk. It sends the line to the log's own writer thread, named `log`, which writes the lines to `log.txt` in the order they were sent. Windows once held a core's first writes to its new log for up to 49ms ([how long](../findings/how-long-can-windows-hold-a-cores-first-writes-to-its-log.md)), which used to hold the loop while it did.

At most 1,024 lines wait for the writer (`WAITING` in `log.rs`), and a thread that logs one more waits for room. A live run's loop logs a few lines in 49ms, so it waits only in a storm of lines. A replay at a raised level logs faster than the writer writes, and waits.

The cap counts the bytes sent to the writer. The panic hook's line goes past the cap, and the hook waits at most 500ms for the writer to write it. A run or a replay that ends waits for the writer to write every line before it returns. [What threads does the core run?](what-threads-does-the-core-run.md) has the writer beside the core's other threads.

## The loop's stats

Once a minute, and as the core exits for the whole run as well, the core logs a line of the loop's stats (`src/apps/core/src/loop_stats.rs`):

```text
INFO dualinput_core::loop_stats: the loop's stats window="minute" seconds=60.0 inputs=36957 busy_percent=0.34 wait_p50_us=12 wait_p99_us=57 wait_p999_us=115 wait_max_us=2172 over_1ms=0 slowest_us=301 slowest_seq=29874 slowest_stamp=30876413578
```

| Field | What it counts |
| --- | --- |
| `window` | `minute`, or `run` for the whole run, logged last as the core exits |
| `inputs` | The inputs the loop handled |
| `busy_percent` | The share of the time the loop was busy with an input, from taking it to asking for the next, its recording and its outputs included |
| `wait_p50_us`, `wait_p99_us`, `wait_p999_us`, `wait_max_us` | How long inputs waited in the queue before the loop took them, at p50, p99, p99.9, and at most. Each percentile comes from buckets, and is at most 1/16 above the true one |
| `over_1ms` | How many inputs took longer to handle than a handler's budget of 1ms |
| `slowest_us`, `slowest_seq`, `slowest_stamp` | The input that took longest, with its time, its sequence number, and its stamp |

The minute's line goes out with the first input after a minute has passed, so an idle loop writes it late. With these lines, the log a pilot sends shows whether the loop kept up, and the bench, our tests that run whole cores on one PC, reads the loop's budgets from the same lines ([does the loop keep up?](../findings/does-the-cores-loop-keep-up-with-a-busy-flight.md)). How the bench runs is another piece of this move's.

## What stays out

Every line has the pilot's home folder's path replaced with `%USERPROFILE%` before it's sent, since the path names their Windows account. [What stays out of a log and a recording?](what-stays-out-of-a-log-and-a-recording.md) says what else stays out, and why.

## History

- 2026-11-18: Each thread wrote its own lines to `log.txt`, the loop's on the loop, until a write Windows held for up to 49ms put a handler over its 1ms, and the log got a writer thread of its own.
