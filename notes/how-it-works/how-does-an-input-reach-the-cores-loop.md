---
title: How does an input reach the core's loop?
about: [architecture/core]
date: 2026-10-15
code: [src/apps/core/src/queue.rs, src/apps/core/src/clock.rs, src/platform/kernel/src/edge.rs, src/platform/kernel/src/registry.rs]
---

Through one queue, which every thread of the core's edge pushes into: the queue gives each input the next sequence number and a stamp of the time, under one lock, and the loop takes them out in that order. The core is the Dual Input program on each pilot's PC, and its loop is the one thread that handles inputs ([why one loop](../decisions/why-does-the-core-run-everything-on-one-loop.md)). An input is its sequence number, its stamp, its source, and the bytes that came in, unparsed (`Input` in `src/platform/kernel/src/edge.rs`).

## The queue

`push` in `src/apps/core/src/queue.rs` takes the queue's lock, gives the input the next sequence number, reads the PC's clock, appends the input with that stamp, and lets go. So the stamps rise in the order the loop takes the inputs, which a handler that compares two stamps relies on, and which a replay needs, since it repeats the run input by input.

- **The clock** is Windows' performance counter, through `QueryPerformanceCounter`, in µs, converted in 128 bits since, at the 10 MHz Windows runs the counter at under a hypervisor, its ticks times 1,000,000 overflow a signed 64-bit integer after about 10.7 days of the PC running (`src/apps/core/src/clock.rs`). It's the only clock the core's logic ever sees.
- **The lock** is std's `Mutex` over a `VecDeque`, and the loop sleeps on a `Condvar` while the queue is empty.
- **The queue has no bound.** The sim's thread has to go on taking SimConnect's messages, and tokio's tasks must never wait on the loop.
- **A loop that falls behind is logged.** When the input the loop takes has waited over 100ms, it logs a warning, once, and a line when it has caught up, so a test that loads the core sees it.

A test in `queue.rs` has two threads push 200,000 inputs each, and checks that every stamp rises with its sequence number. The bench runs the same on three threads for an hour, through the recording's writer, which refuses a stamp that falls.

## Sources

Each unit that takes input from outside the core registers a source with `source::<K>(handler)`, and the edge pushes that unit's inputs under it. A unit is one crate's state and its handlers. Sources are numbered in the order they register: the kernel's own three first, then the units' in the order the core's `main` registers them, which one build always repeats. So a recording names a source by its number alone, and a recording replays only on the build that wrote it.

| Number | Source | What comes in |
| --- | --- | --- |
| 0 | The kernel's `FIRST` | The core's first input: the seed of every random ID, and the files the units read as the core starts, such as the settings |
| 1 | The kernel's `TIMERS` | A timer firing, from the timer thread |
| 2 | The kernel's `JOBS` | A job's result, or its error |
| 3 | The clients crate's `Sockets` | What the WebSocket server hears from the apps and the cockpit panels |
| 4 | The sim service's `Seam` | What the sim hands up through SimConnect: each message, copied whole, each connection's open and loss, and the sim's process starting or ending |
| 5 | The core helper's service's `Pipe` | The core helper, the program the core starts for keys, buttons, the mouse, and sound: each message from it, and its process starting, failing to start, or exiting |
| 6 | The network crate's `Transport` | Each event of the transport, which runs iroh's connections to the crew's PCs, with the messages as they arrived |
| 7 | The recording crate's `Writer` | The recording's writer saying it stopped, on a failed write or a full drive |

The numbers are a release build's, from `src/apps/core/src/main.rs`. A bench build registers test units of its own, with sources of their own.

## The bytes are parsed on the loop

The edge pushes the bytes as they came, and the unit that owns the source parses them on the loop, in its handler, within the handler's 1ms. So the only code that runs live and never in a replay is the edge's copying, and a replay goes down the same path as the run, from the same bytes.

The edge also changes nothing in an input: it doesn't swap the pilot's home folder out of a path, for one ([what stays out of a log and a recording](what-stays-out-of-a-log-and-a-recording.md)).

## Why it's done this way

**Why the stamp is taken under the lock.** Two threads that each stamp and then push can push in the other order. FS Copilot, another developer's shared-cockpit app, whose fork we worked on before Dual Input, had that bug: its pre-PR review found, by reading its code, that presses and drags arriving on separate threads could be recorded with their times opposite to their sequence numbers, and the receiver would drop one as a copy (FS Copilot fork, `record/pointer-forwarding/docs/12-pre-pr-review.md`, "R15"). A channel, std's or crossbeam's, would push without a lock, but its stamp and its send are two steps, with the same gap. parking_lot's lock has no poisoning, which std's has, but a thread holds ours only to read the clock and append, and a panic anywhere ends the core before anyone could see a poisoned lock.

**Why the bytes are parsed on the loop.** fsc-editor, an earlier tool of ours, parsed the sim's events before its replay came in, so its replay ran a path of its own beside the live one. The replay's path fed the store of live values, while each live handler had to feed it itself, and the input events' handlers didn't: they "captured every value, recorded it as evidence, and showed none of it", and that bug shipped (fsc-editor, `src/main/sim/fixtures/README.md`, `pa24-beacon-input`). With one path, no such bug can hide in the replay.

We decided this on 2026-10-15, while designing the core's loop and its edge.
