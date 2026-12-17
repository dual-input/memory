---
title: Two values of an entry closer than its tolerance count as the same, so a value that drifts is sent once for each tolerance it moves
kind: how it works
about: [sync/engine/readings]
date: 2026-11-30
code: [src/engines/sync-engine/src/state.rs]
---

`tolerance` is a positive number in the units the entry's `read` gives.
It's for a value the aircraft moves slowly on its own, such as [the C172's gyro](how-fast-does-the-c172s-gyro-drift.md), which would otherwise be sent 20 times a second for the whole flight.

Every comparison of an entry's values uses it, with two exceptions that stay exact: whether a reading differs from the last one, and [catch-up's order](in-what-order-does-a-catch-up-write.md).
So a write function always reads the latest value in `state`, and a drifting entry goes last in a catch-up.

**The last counted value** is what drift is measured from.
It's the first reading, then each value a write read back, and each reading at least the tolerance away from it.
A write going out doesn't move it, so the drift before a write lands counts for nothing.

**A read back** goes to the pending value nearest the reading, and to the older of two as near.
Choosing the oldest match would leave a stepping write's later steps pending after the sim had read past them, to be flagged though they landed.

On a following machine, an entry the pilot flying owns is put back each time its own drift passes the tolerance.

[What we know goes wrong with it](a-following-c172-keeps-putting-its-heading-card-back.md) is in an item of its own.
