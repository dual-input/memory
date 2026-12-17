---
title: Fixes from the first flight with friends
kind: change
about: [sync/engine/writes, sync/engine/who-sends, sync/state-sync]
date: 2026-11-18
commits: [ae09135d, def49b64]
code: [src/engines/sync-engine/src/state.rs]
---

Presets go as calculator code, every write that never lands is logged, and the PC taking control writes the pilot flying's entries.

All of it came from [the first flight with friends](what-made-the-58p-drift-after-a-handover.md).

- Our module calls a preset as calculator code. The SDK's call had jammed the 58P's heading bug.
- A write function can say what its entry will read, so a value the aircraft rounds counts as landed.
- Every write that never lands gets a log line, where only an entry's first did.
- A following machine no longer warns about the pilot flying's entries.
- As control passes, the PC taking it writes those entries once.

In the sim the presets took every value, and the heading bug followed.
The 58P still banked after a handover, which [has its own cause](what-happens-to-the-58ps-autopilot-while-it-follows.md).
