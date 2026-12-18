---
title: Why do the core's timers run on a thread of their own?
about: [architecture/core]
date: 2026-10-15
rests_on: [how-late-does-a-timer-wake-on-windows]
code: [src/apps/core/src/edges/timer.rs]
---

Because only a high-resolution waitable timer, a Windows timer a thread sleeps on, wakes close enough to its deadline, and a thread waiting on one can do nothing else. tokio's sleep, which the core's other waiting work runs on ([why tokio](why-does-the-core-run-on-tokio.md)), woke up to 16.9ms late, which can miss a whole frame of the sim at 60 fps. The waitable timer's latest was 1.46ms ([how late a timer wakes](../findings/how-late-does-a-timer-wake-on-windows.md)).

These are the timers the core's loop sets: a unit of the core asks for one, and when it's due, its firing reaches the loop as an input like any other ([how an input reaches the loop](../how-it-works/how-does-an-input-reach-the-cores-loop.md)). The thread reaches Windows through the windows-sys crate. The core never calls `timeBeginPeriod`, which asks Windows for a finer tick for the whole process, since that helped tokio in only one run of four.

We decided this on 2026-10-15, while designing the core's loop and edge, and it was numbered decision 066 on 2026-12-15.

## How the thread works

- **What it holds:** every timer that's set and not yet due, ordered by its deadline, and found by its ID for a cancel.
- **What it waits on:** the high-resolution waitable timer, set for the nearest deadline, and an event that wakes it whenever the loop sets or cancels a timer, or the core stops. With no timer set, it waits on the event alone.
- **When it wakes:** it reads its messages, then pushes every timer whose deadline has passed into the loop's queue as an input, which the queue stamps. Then it sets the waitable timer for the next deadline and waits again.
- **If Windows refuses the high-resolution timer:** the thread logs a warning that timers may fire up to a scheduler tick late, and waits on an ordinary waitable timer instead.

A timer is due at the stamp of the input whose handler set it, plus its delay, so a replay, which runs no timers and takes each firing from the recording, sees the same deadlines.

## What it was chosen over

**tokio's timers,** which decision 027 had given them, along with the rest of the core's waiting work. They could be a frame late, and `timeBeginPeriod(1)` didn't reliably make them finer. The rest of decision 027 stands: tokio still carries the sockets and jobs, and the timers of the work that runs on it, such as the transport's.

## History

- 2026-10-15: The loop's timers ran on tokio, as all the core's waiting work did under decision 027 of 2026-10-09.
