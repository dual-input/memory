---
title: "While a write function's result is still on its way, other readings of its entry stay on this PC, since they're usually the write passing through"
kind: decision
about: [sync/engine/readings]
date: 2026-12-02
rests_on: [what-happens-when-a-write-takes-two-presses]
code: [src/engines/sync-engine/src/state.rs]
---

A function gives the engine only the value it ends at, so the engine can't recognize the ones between.
It takes any unexplained reading as one of those until the write reads back.

If the write never lands, the latest reading goes out as a local change after all, so two pilots who move one control at once still end on the same value, up to 1.5s late.

A name, a toggle, and steps don't need this, because each value they write is pending.

**The cost:** a pilot who moves that control themself, while a crew member's write to it is on its way, is heard only when the check gives up.

The user decided this on 2026-12-02.
