---
title: Replay's banner says moves will be reset, but they're sent
kind: item
about: [sync/cockpit-stream, sync/state-sync]
date: 2026-12-17
type: bug
status: new
code: [src/platform/cockpit-stream/src/lib.rs, src/features/state-sync/core/src/lib.rs]
---

During a replay the banner says anything the pilot moves will be reset, and the engine sends it to the crew.
Found by reading the code for these notes, not seen in a flight.

`say_catching_up` shows the same card for a catch-up and for a replay: "Anything you move in the cockpit now will be reset."

It's true of a catch-up, where the engine puts each change back.
State sync's `engine_ctx` takes `catching_up` from the stream's catch-up alone, so in a replay a shared change goes out as it would at any other time.

It's only undone if the replay still holds a change to the same entry by the pilot flying, which then [wins](which-of-two-changes-to-one-entry-wins.md).

Either the card is wrong or the engine is.
The design doesn't say which was meant.
