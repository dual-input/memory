---
title: A write waits for its entry's first reading, and one that decides from readings also waits while another entry's write hasn't read back
kind: how it works
about: [sync/engine/writes]
date: 2026-12-02
code: [src/engines/sync-engine/src/state.rs]
---

This holds for a crew member's change and a catch-up's.

1. **For the entry's first reading.**
   A toggle can't compare with a reading that hasn't come.
   If the sim refuses to read the entry, the write is dropped.
   Entries that count have nothing to wait for.
2. **For another entry's pending value**, if the write is a toggle, a stepping write, or a function.
   Those three decide from what the cockpit reads, and the other write may be about to change it ([why](why-do-writes-that-read-the-cockpit-wait-in-the-engine.md)).
   A write that only sets a value doesn't wait for this.
3. **Behind a write that already waits.**
   Every later write lines up, whatever its form, so they go in the order they came.
4. **For the entry's own function**, while it still has actions to send after a `wait()` or a `.repeat()`.
   Values that come meanwhile collapse into one write of the newest.

A waiting write goes at the second frame after nothing blocks it, not the first, because we don't know where the sim's frame event falls among one frame's readings.
It writes the entry's synced value as it stands then, so a newer change has the last word.

The cockpit stream applies nothing after a change whose write waits, until it goes.

What never waits:

- a put-back, and the writes as control passes, since both restore this PC's own control
- an event entry's write, though the stream holds it while an earlier one waits

What keeps nobody waiting: a following machine's write of what the pilot flying owns.
Its autopilot can move the trim faster than it reads back, and every switch would wait out the check.

A write the aircraft never takes keeps the ones behind it waiting 1.5s, so [a catch-up can crawl](a-catch-up-crawls-behind-writes-that-never-land.md).

## History

- 2026-12-02: A newer value started its function's run at once and cut the older one short, so it aimed from a value the dropped actions never reached.
- 2026-11-19: Only the first reading was waited for. Altitude hold and vertical speed mode, arriving together, [undid each other](how-soon-does-the-sim-show-an-autopilot-events-effect.md).
