---
title: What threads does the core run?
about: [architecture/core]
date: 2026-11-18
code: [src/apps/core/src/run.rs, src/apps/core/src/edges/, src/apps/core/src/recording/writer.rs, src/apps/core/src/log.rs]
---

The loop, which runs all of the core's logic, and a handful of threads around it that do the waiting so the loop never has to: tokio's two worker threads and its blocking pool, a timer thread, the recording's writer, the log's writer, and the sim's thread. The core is the Dual Input program on each pilot's PC. Its loop takes one input at a time from one queue and never waits ([why](../decisions/why-does-the-core-run-everything-on-one-loop.md)). Every thread around it, the core's edge, either pushes what it waited for into the queue as an input, or carries out what the loop put out. `run` in `src/apps/core/src/run.rs` starts them all.

```text
 main thread (the first input) ─┐
 sim thread ────────────────────┤
 tokio's workers: WebSockets,   │                       ┌─▶ the recording's writer: every input, and the checkpoints
   the transport and iroh,      │                       │
   fetches, the helper's pipe ──┼─▶ queue ─▶ the loop ──┼─▶ each output, to the sink for its type:
 tokio's blocking pool: jobs ───┤   stamped              │      timers ▶ the timer thread
 timer thread ──────────────────┤   under its lock       │      jobs ▶ tokio's pool, or a task for a fetch
 recording's writer, if it stops┘                        │      sim calls ▶ the sim thread
                                                         │      sends, socket and pipe messages ▶ tokio's tasks
 every thread's log lines ─▶ the log's writer ─▶ log.txt └─▶ the exit, which the loop takes itself
```

## Each thread

| Thread | Runs | Why it's there |
| --- | --- | --- |
| The loop, named `loop` | The kernel, which calls each unit's handlers, then hands each output to its sink. A replay runs its own loop on the same stack (`src/apps/core/src/recording/replay.rs`) | Everything that decides runs on one thread. Its stack is 16 MB: a profile's write functions run on it, in the sandbox, which lets QuickJS-ng use 1 MB below each call into JavaScript (`STACK` in `src/engines/sandbox/src/lib.rs`), so the loop needs room above its own frames. The 16 MB itself comes from p10, a probe that ran a whole core's load on one thread, which gave its loop that much with no reason recorded. A TODO in `run.rs` says to size it from what QuickJS-ng needs once the bench has measured it |
| tokio's runtime, with 2 worker threads named `tokio` | The WebSocket server and every client's socket, the transport, which runs iroh's connections to the crew's PCs, each job's HTTPS fetch, and the core helper's process and its pipe | All of these wait on the network or another process, which tokio does for many at once ([why tokio](../decisions/why-does-the-core-run-on-tokio.md)) |
| tokio's blocking pool, at most 4 threads | Every job but a fetch: reading and writing files, listing and deleting, finding folders, the clipboard, opening Explorer, and an engine's work on what a job read ([jobs](how-does-a-handler-wait-do-slow-work-or-draw-an-id.md)) | Each of these blocks the thread it runs on, and one pool serves them, where a second of ours would do the same work. It runs several at once, so two writes of one path can land in either order |
| The timer thread, named `timers` | A list of every deadline the loop set, ordered by when it's due, waiting on a high-resolution waitable timer for the nearest, or on an event that wakes it when a timer is set or canceled | tokio's timers woke up to 17ms late, and this kind of Windows timer within 1.5ms ([why a thread of their own](../decisions/why-do-the-cores-timers-run-on-a-thread-of-their-own.md)) |
| The recording's writer, named `writer` | Each record the loop sends it, encoded by the recording-format engine into one zstd frame for the whole run, flushed each second | The loop never waits on the disk. It stops the recording, and nothing else, on a failed write or once the drive has under 1 GB free, and tells the recording crate through an input of its own ([what a recording holds](what-does-a-recording-hold.md)) |
| The log's writer, named `log` | Every line any thread logs, written to the run's `log.txt` in the order they were sent | Windows once held a core's early writes to its new `log.txt` for up to 49ms, on the loop's thread ([how long Windows held them](../findings/how-long-can-windows-hold-a-cores-first-writes-to-its-log.md)) |
| The sim's thread | The sim edge, which holds every connection to the sim through SimConnect, makes each call the loop puts out, and pushes what the sim hands up | SimConnect's clients aren't thread-safe, so one thread holds them all. How the core reaches the sim is still in the old record, in `record/areas/core/03-sim-seam-and-wasm-module.md`, until another piece of the move brings it here. A bench build puts the stand-in sim in the edge's place, on a thread of its own named `stand-in`, in place of the sim's |

The main thread starts the others, pushes the core's first input, and waits for the loop to end. Then it gives the edges 750ms in all to carry out what was already put out, stops the threads, and lets the writers finish ([how the core starts and exits](how-does-the-core-start-and-exit.md)).

## The log's writer

Each thread that logs a line hands it to the log's writer through a channel that holds up to 1,024 lines, and only a thread that logs one more than that waits for room. A live run's loop logs a few lines in 49ms, so it waits only in a storm of lines. A replay logging at a raised level writes faster than the writer can, and waits as it did when each thread wrote its own lines.

The 16 MB cap on a live run's `log.txt` counts the bytes sent to the writer. The panic hook's line goes past the cap, and the hook waits at most 500ms for the log's writer to write it, then at most 500ms for the recording's writer, so a crash waits 1s at most. A run or a replay that ends waits for the log's writer to write every line before it returns.

## History

- 2026-11-18: The run's log had no thread of its own: each thread wrote its own lines to `log.txt`, the loop's on the loop. The first core of a few of the bench's tests then went over a handler's 1ms in one of its first inputs, held by Windows in a write to its new log for up to 49ms, so the log got a writer of its own.
