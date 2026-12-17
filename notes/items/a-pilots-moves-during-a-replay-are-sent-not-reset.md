---
title: Replay's banner says moves will be reset, but they're sent
about: [sync/cockpit-stream, sync/state-sync]
date: 2026-12-17
type: bug
status: new
code: [src/platform/cockpit-stream/src/lib.rs, src/features/state-sync/core/src/lib.rs]
---

When a lost connection comes back, each PC [replays the changes it missed](../how-it-works/how-does-a-replay-after-a-cut-link-work.md), and a banner tells the pilot: "Anything you move in the cockpit now will be reset." For shared controls, such as switches, that isn't true. If the pilot moves one during the replay, the change is sent to the crew as usual. A pilot who trusts the banner could flip a switch, expect it to go back, and change it in every cockpit.

We found this by reading the code, and haven't seen it in a flight.

The banner is the same one shown during a [catch-up](../how-it-works/how-does-a-catch-up-run.md), which is how a late joiner gets the current state of the cockpit. There it's right for switches, knobs, and levers, which are put back and not sent. A press that syncs as an [event](../../parts/sync/engine/events.md) isn't sent either, but there's nothing to put back. During a replay, only two kinds of change are undone:

- a change to a control that belongs to the pilot flying, such as an engine lever, made by anyone else. That's [always put back](../decisions/why-is-a-following-pilots-change-put-back.md), replay or not;
- a change to a shared control, if the replay still holds a change the pilot flying made to the same one. [The pilot flying's change wins](../how-it-works/which-of-two-changes-to-one-entry-wins.md).

Either the banner or the behavior has to change, and the design doesn't say which one was meant.

- **The banner** is `say_catching_up` in `src/platform/cockpit-stream/src/lib.rs`. It already knows whether it's showing a catch-up or a replay, but uses the same words for both.
- **The behavior** comes from `engine_ctx` in `src/features/state-sync/core/src/lib.rs`. It tells the [sync engine](../../parts/sync/engine.md), which decides what to send, that the PC is catching up only during a catch-up, not during a replay.
