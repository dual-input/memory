---
title: Catch-up crawls when writes don't land
about: [sync/catch-up, sync/engine/writes]
date: 2026-11-23
type: bug
status: later
minor: true
code: [src/engines/sync-engine/src/state.rs]
---

A [catch-up](../../parts/sync/catch-up.md), which sets one pilot's controls to match the pilot flying's, can take many seconds when the aircraft ignores some of what it's told. Until it ends, that pilot can't normally take control, and any synced control they move is put back.

Some writes have to look at the cockpit first: a toggle, a knob turned in steps, or a write function, which is a small script in the profile. Each of them [waits until the writes before it have shown](../how-it-works/when-does-a-write-wait.md) in the cockpit, and everything after it waits too. A write that never lands is given up on only after 1.5 seconds, so each one with such a write behind it adds about that much. Writes to controls that belong to the pilot flying, such as the trim, hold up nothing.

| Catch-up | Time |
| --- | --- |
| On the test bench, with every write landing | about a third of a second |
| With a stand-in for the sim that took none of the Baron 58P's writes, in two runs | 24.6 and 26.1 seconds |

In a real aircraft, it would take several controls in a row that ignore their writes, perhaps because their electrical bus has no power. We haven't seen that happen.

We accepted this as a known limit on 2026-11-23. The waiting is there because writes sent too early [undid each other](../decisions/why-do-writes-that-read-the-cockpit-wait-in-the-engine.md), so a fix has to keep that from coming back. The code is `write` and `release` in `src/engines/sync-engine/src/state.rs`, and the two slow runs are in `record/areas/sync/results/2026-11-23-catch-up-behind-writes-that-never-land.txt`. The test bench's time is in `record/areas/sync/log.md`, under 2026-11-23.
