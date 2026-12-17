---
title: A change to an entry that never reads waits silently
kind: item
about: [sync/engine/writes]
date: 2026-12-17
type: bug
status: new
code: [src/engines/sync-engine/src/state.rs]
---

A crew member's change to an entry that never gets a reading waits for good, and nobody is told.
Found by reading the code for these notes, not seen in a flight.

A write [waits for its entry's first reading](when-does-a-write-wait.md).
If the sim refuses the read, or the instrument's path fails, the write is dropped or the pilot is told.
An `instrument()` in an aircraft where no panel holds that instrument sends neither a reading nor a refusal.

In a catch-up, such a write is flagged after 1.5s (`unread_catch_up`).
A live change isn't: `write_now` keeps it in `awaiting_reading`, answers the stream as done, and `check` looks only at pending values.

A pilot would see the control not follow, with no card.
