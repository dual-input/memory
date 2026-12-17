---
title: A reading that matches a pending value is our own write coming back, and one that nothing explains is a pilot's change
kind: how it works
about: [sync/engine/readings]
date: 2026-12-02
code: [src/engines/sync-engine/src/state.rs]
---

`Engine::reading` asks these questions of each reading, in this order, and stops at the first yes:

| | Question | If yes |
| --- | --- | --- |
| 1 | Is it the entry's first reading? | Kept, and counted as taken when the profile loaded. A write that waited for it goes. |
| 2 | Is it the same as the last reading? | Nothing happens. |
| 3 | Does it match a pending value, one we wrote that hasn't been read yet? | It's that write **read back**. It clears that value and every older one pending. |
| 4 | Is it within the entry's tolerance of the last counted value? | It's drift, and nothing happens. |
| 5 | Does the entry have a write waiting its turn, and is this the value it wants? | The write ahead of it brought the value, as altitude hold's event turns vertical speed mode off. Nothing is sent. |
| 6 | Has the entry's write function sent something that hasn't read back? | It's that write **on its way** past another value ([why](why-does-a-reading-on-a-write-functions-way-wait.md)). Nothing is sent, unless the write never lands. |
| 7 | None of these | It's a **local change**, which is sent or [put back](what-happens-to-a-change-a-pc-may-not-send.md). |

Two numbers are the same when they're equal as `f32`, since a value written as 165 came back as 165.000002 (measured on MSFS 2024, 2026-10-02, on an AI object's `A:` variable).

A value stays pending until a reading matches it, with no time limit but [the check](how-is-a-write-checked.md).
So a knob the other pilot turns arrives as 100, 101, 102, and a reading of 100 that lags behind clears 100 and sends nothing.
A pilot who turns the knob back through 101 a second later is heard, since those values cleared long ago.
A rule that remembered what we wrote for a fixed time would have swallowed that turn.

An event has no reading, so it uses [tokens](how-does-an-event-entry-sync.md) instead.

In the code and the profile extension's Sync log, the names are `pending`, `read back`, `passes` (question 6), `now reads` (question 5), and `local change`.

## History

- 2026-12-02: Question 6 wasn't asked. A reading on a write function's way went to the crew as the pilot's change, and [two presses of the C172's clock](what-happens-when-a-write-takes-two-presses.md) left two clocks apart.
- 2026-11-30: Question 4 wasn't asked, since entries had no tolerance, and every reading that matched nothing was a change.
- 2026-11-19: Question 5 wasn't asked, since no write waited for another.
