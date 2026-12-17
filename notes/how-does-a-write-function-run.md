---
title: "A write function runs once for each value, sees the cockpit through `state`, and sends nothing unless it finishes"
kind: how it works
about: [sync/engine/writes]
date: 2026-12-02
code: [src/engines/sync-engine/src/script.rs]
---

```js
(value) => {
  if (state.battery === 0) return
  write(K('SET_XPDR_MODE'), value)   // a made-up event
}
```

It runs only on a PC that receives a change, once for each value, and never again when an entry it read changes.
Its `write()`, `wait()`, and `expect()` calls are collected and checked once it returns.
So a function that throws, or writes something no action can be, sends nothing.

**`state`** holds each state entry's reading.
Its own entry is the exception: while an earlier write of its own is on its way, `state` shows where that write will land.
Two changes can arrive 50ms apart and a write can take 67ms to show at 30 fps, so a function that works out a turn from its own reading would otherwise add the first turn twice.

**`expect(reading)`** says what the entry will read once the write lands, for an aircraft that rounds, as [the 58P's heading bug does](what-does-the-58ps-heading-bug-round-to.md).
Calling it twice fails the run.

**Limits.**
Each loaded profile has one QuickJS-ng runtime, with 64 MB and a count of interrupt checks that comes to about 100ms on our development machine.
[A function at a limit stops its entry](why-does-a-write-function-at-its-limit-stop-its-entry.md), and one that throws only fails that write.

It compiles at its first run, which costs that run about 20µs.
