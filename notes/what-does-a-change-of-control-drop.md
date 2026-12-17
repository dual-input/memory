---
title: A change of control drops what the old pilot flying did that the new one hadn't seen, and whoever had applied it catches up
kind: how it works
about: [sync/cockpit-stream]
date: 2026-10-25
code: [src/platform/cockpit-stream/src/order.rs, src/platform/cockpit-stream/src/lib.rs]
---

If Ben takes control while Ana's link is cut, what Ana did alone never happened in the aircraft Ben is flying.

Every message carries the control value it was made under.
The PC that makes a change of control sends a `CONTROL` message, whose vector clock says what its pilot had seen.
So when a message from the old pilot flying, made under the old value, comes up:

- The `CONTROL` message's clock includes it: it applies.
- It doesn't: it's skipped.
- The `CONTROL` message hasn't arrived: it waits for it.

This is the same live and in a replay.
A pilot who hands over on their own loses nothing, since their handover comes after everything they did.

A PC that had already applied a dropped message, the old pilot's own at least, asks the new pilot flying for a [catch-up](how-does-a-catch-up-run.md) once no replay runs.

A change still held in the stream as control passes goes out under the value it was made under, so it's judged as the old pilot's.

## History

- 2026-10-12: The rule was to drop the old pilot's messages that arrived in a replay. A pilot who left while the other was still replaying would have lost their last changes.
