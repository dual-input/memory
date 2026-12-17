---
title: An event entry's firing is sent as it happens, and the PC that replays it leaves a token so the echo isn't sent back
kind: how it works
about: [sync/engine/events]
date: 2026-12-02
code: [src/engines/sync-engine/src/events.rs, src/engines/sync-engine/src/runs.rs]
---

**Sending.**
A `K:`, `H:`, or `B:` event counts each time it fires.
A variable counts each time it goes from 0 to anything else, a *pulse*, and carries the value it rose to.
Two firings never merge, and the stream doesn't hold one back.

**Receiving.**
The entry's `write` runs with the event's value, if it had one.
A write that needs a value and gets none sends nothing, with a line in the log.

**The token.**
The replayed press usually makes this aircraft report the same event.
So the engine leaves a token for the name the entry is `on:`, and the next time that name fires here it uses the token up and goes nowhere.
A token lasts until 1s after the write's last action, since an aircraft can swallow the event and never report it, and the token would then eat the pilot's own next press.
It outlives a held press for the same reason a hold needs it: a report that came at the release, after the token had gone, would be sent back, held and sent again by the first PC, and so on forever.

Only one name gets a token, the one the entry hears.
For anything else its write sets off, see [`ignore`](how-does-ignore-work.md).

Events are best effort: nothing checks that one worked, and a catch-up never brings one back.
A pulse that rises and falls within one frame is missed, since a variable is read once a frame.

## History

- 2026-12-02: A token lasted 1s from the arrival, which a write with a long `wait()` outlived.
