---
title: Why does a panic end the core?
about: [architecture/core]
date: 2026-11-18
rests_on: []
code: [src/apps/core/src/panic.rs, src/apps/core/src/run_context.rs, Cargo.toml]
---

Because a restart brings every feature back, where carrying on past the bug would leave a session half working. A panic is Rust's way of stopping when the code hits something it never should, which means a bug of ours. The core is the Dual Input program on each pilot's PC. A panic on any of its threads ends the whole program, the desktop app starts it again, and the pilot comes back to the session as a late joiner ([why a late joiner](why-does-a-crashed-core-come-back-as-a-late-joiner.md)). The recording of the run that crashed shows us the bug: a replay of it panics at the same input.

We decided this on 2026-10-15.

## What happens at a panic

1. **The panic hook runs first.** Rust runs it before a program aborts as well as before one unwinds. It logs the panic, the sequence number of the input the loop was handling, and the unit that was running. A bench test finds a crashed run by that line, "panic at input".
2. **It waits for the two writers.** It waits at most 500ms for the log's writer to write that line, then at most 500ms for the recording's writer to put everything it was sent on disk. That already includes the input being handled, since the loop records each input before handling it ([what a recording holds](../how-it-works/what-does-a-recording-hold.md)).
3. **The process ends,** with a code other than 0. A release build sets `panic = "abort"` in the workspace's `Cargo.toml`. The hook also aborts the process itself in every live run, so a development build crashes the way a release does. Only a test that runs a core inside its own process turns that off.
4. **The desktop app starts the core again,** 2s after an exit other than 0, and the restarted core comes back to the session it finds in its session file.

`tools/bench/scenarios/desktop-app.ts` checks all of this in one test: a unit's panic in a session exits with a code other than 0, the desktop app starts the core again, it comes back to the session, and the replay of the crashed run panics at the same input.

## What it was chosen over

**Catching a feature's panic, and turning that feature off for the rest of the session.** That would be a mechanism for recovering from our own bugs. It would also leave a session half working. A following PC whose flight-model feature was off would fly on its own while the crew thought it was following. A restart and a late join bring every feature back.

The desktop app is the exception. It unwinds instead, as its `Cargo.toml` says, since nothing would start it again.

## History

- 2026-11-18: The log was written on the thread that logged each line, and the hook waited only for the recording's writer, at most 500ms. Windows held a core's early writes to its log for up to 49ms on the loop's thread, so the log got a writer of its own, which the hook now waits for first.
- 2026-10-18: The watcher, a separate program that started with Windows, started the crashed core again. Decision 050 gave its jobs to the desktop app.
