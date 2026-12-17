---
title: When a cut link comes back, each side sends the other every message it missed, in order, with gaps cut to 2s
kind: how it works
about: [sync/cockpit-stream, sync/catch-up]
date: 2026-10-25
code: [src/platform/cockpit-stream/src/lib.rs, src/platform/cockpit-stream/src/order.rs]
---

Each PC keeps every message it sent or applied until every other member's clock covers it.
During a cut that list grows, until the link is back or the member counts as gone after 30 minutes.
It stays under 4 MB for 30 minutes at 20 changes a second ([measured](how-big-are-syncs-messages.md)).

When the link comes up *again* (`LinkUp { again: true }`), a PC sends `Replay` with its own clock, then each kept message the other's last clock doesn't cover.
The receiver is replaying until its clock covers the one `Replay` carried.

**Runs collapse.**
Of a run of changes to what the pilot flying owns, with nothing else between them, only the last for each entry applies, with no gap before it.
A pilot working the throttle for a minute would otherwise replay for minutes.
Each lever still has the value it had before every event that followed.
None of these applies until the whole replay has arrived, since a later one can't be ruled out before.

**Meanwhile** the returning pilot can't take control, their displays are locked, and the banner says they're catching up.
What they move in the cockpit is sent as usual, though [the banner says otherwise](a-pilots-moves-during-a-replay-are-sent-not-reset.md).

A link that comes up for a new member or a restarted core brings no replay.
Those [catch up](how-does-a-catch-up-run.md) instead.
