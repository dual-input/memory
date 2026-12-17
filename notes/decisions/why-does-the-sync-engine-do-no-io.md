---
title: Why does the sync engine do no I/O?
about: [sync/engine]
date: 2026-10-16
rests_on: []
code: [src/engines/sync-engine/src/lib.rs, src/engines/sync-engine/src/once.rs]
---

The sync engine does no input or output (io) so that the same code can run anywhere and give the same answer every time. It never talks to the sim, the network, or the disk, and never reads a clock. That lets a test play out a flight by hand, a recording replay a bug exactly, and another program use the engine without the rest of Dual Input.

[The sync engine](../../parts/sync/engine.md) decides what each change in a cockpit means and what to write. Its caller tells it what happened and what time it is, and it returns a list of things to do, such as "set this variable" or "send this change". In a flight the caller is [state sync](../../parts/sync/state-sync.md), which does them.

## Where the decision came from

The engine follows two rules we agreed to for the whole project on 2026-10-14. The engine's own design followed on 2026-10-16.

1. **The core runs as one loop.** The core is the program on each pilot's PC. It takes every input from one queue, stamped with its time, and the code that handles an input does no io and reads no clock. Replaying a recorded queue through the same build then repeats the whole run, so a bug report's recording can reproduce the bug on our PC.
2. **An engine is a library that knows nothing of the app.** It has to build and run outside the core, so that a tool for writing profiles can use it too.

## What it was chosen over

These were weighed for those two rules. The record has no separate comparison for the sync engine.

- **A task of its own for each feature, all running at once.** The order between them would be up to the scheduler. Two features could write to the sim in either order, and a replay would need every message between them recorded too.
- **Simulating the world around the code.** Some test tools replace the network and the clock with pretend ones. They can repeat a made-up run, but not one that happened on a pilot's PC.
- **A second copy of the rules in the profile tool.** An earlier project of ours, fsc-editor, copied eight functions from the program it worked with. Its first version had bugs that were found only by rereading, not by any check.

## What it gives us

- **Exact tests.** The engine's tests [need no core and no sim](../how-it-works/how-is-sync-tested.md). A frame is a function call, so a test can make a reading arrive one frame late every time.
- **Trying out one entry.** When an author runs one entry's write from the profile extension during a flight, a second engine works it out with the same code, and so does the preview, which shows what will be sent. This engine makes only the writes it's asked for. It doesn't wait for other writes or warn about one that fails, and it sends nothing to the crew itself. State sync's own engine still sends the crew a shared control that moves.
- **Profiles can't break a replay.** The JavaScript in a profile gets no clock and no random numbers either. Even the limit on a function that never ends counts steps, not time.

## What it costs

- **Everything that waits is written as stored state.** A check due in 1.5 seconds is a note the engine looks at on each frame. If no frames come, nothing that waits for a time or a frame moves on.
- **The caller has to do its part.** One test forgot to pass on frames and readings, so no write was ever confirmed and the engine [got slower each minute](../findings/how-fast-is-the-sync-engine.md).
- **Someone has to connect it.** State sync exists to turn the sim's readings into the engine's inputs, and its answers into actions.

## In the code

`Ctx` in `src/engines/sync-engine/src/lib.rs` carries the time and who's flying into each call, and `Out` is what comes back. The crate depends only on the message types, the profile format, the JavaScript sandbox, and a logging library. Clippy, a Rust checker that runs on every pull request that changes code, fails if code on the loop reads the clock.
