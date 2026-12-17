---
title: The sync engine and the cockpit stream are built
about: [sync/engine, sync/cockpit-stream]
date: 2026-10-25
commits: [49349178]
code: [src/engines/sync-engine/, src/platform/cockpit-stream/]
---

The two parts at the heart of sync now exist, though nothing connects them to the sim yet. The sync engine decides what a change in one cockpit means and how to make it in another, and the cockpit stream carries the changes between the pilots' PCs, in order.

[The engine](../../parts/sync/engine.md) was tested on its own. [The stream](../../parts/sync/cockpit-stream.md) was tested between copies of Dual Input's main program, the core, with a test unit standing in for state sync, the part that will connect the engine to the sim.

The stream can already bring a cockpit up to date in two ways. [A catch-up](../how-it-works/how-does-a-catch-up-run.md) copies the pilot flying's current values to a pilot who joins late, and [a replay](../how-it-works/how-does-a-replay-after-a-cut-link-work.md) repeats what a pilot missed while their connection was cut.

## What the design had left open

We settled five things in the code:

- **A feature says when it can give and take a catch-up.** The stream can't see whether the aircraft's profile, the file that lists what to sync, is loaded.
- **A held message remembers who was flying when it was made,** not when it's sent. The stream holds a changed value briefly, to send only the newest, and control can pass in that time.
- **A message from the old pilot flying is judged by the newest change of control the PC knows of.** That news comes both on the stream and through the session, in either order. The judgment decides [whether the message is dropped](../how-it-works/what-does-a-change-of-control-drop.md).
- **A pulse carries the value it rose to.** A pulse is a variable that jumps for a moment to signal a press, and with its value, the other PC can write the same pulse.
- **At most 50 messages apply in one input of the core's loop.** The rest follow in the next ones, since a long replay could otherwise queue more calls than the core allows, which would stop it.

## The worst bug the review found

Some writes take several steps, such as a knob turned click by click, and the stream holds later messages until the last step. When a newer value or a put-back replaced such a write, the engine forgot to tell the stream that the old one was done, and everything after it was held for good. It was fixed before this landed.

**Watch for:** the same mistake in anything new that replaces a write in progress.
