---
title: Write lines take expressions and `expect()`
kind: change
about: [sync/engine/writes]
date: 2026-11-29
commits: [5b5837da]
code: [src/engines/sync-engine/src/script.rs, src/engines/sync-engine/src/runs.rs]
---

A write line can convert its value, `expect()` says what a function's entry will read, and a `K:` event's values follow the SDK's order.

- `K('KOHLSMAN_SET', Math.round(value * 16), 0)` needs no function.
- A function calls `expect(reading)` where it used to return the reading, which asked too much of an author who isn't a programmer (user, 2026-11-29).
- The written value goes where `value` stands, or last. It went first, so every profile that wrote a `K:` event with an index changed with this.

An `expect()` hasn't been seen landing in the sim: that check didn't run.
