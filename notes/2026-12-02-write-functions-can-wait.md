---
title: Write functions can `wait()`
kind: change
about: [sync/engine/writes, sync/engine/readings]
date: 2026-12-02
commits: [a6ac0b88, c13a8f06]
code: [src/engines/sync-engine/src/state.rs, src/engines/sync-engine/src/runs.rs]
---

A write function can `wait()` between two actions, and readings it passes on the way stay on this PC.

For buttons that have to be held, or pressed twice with a gap.

Such a write takes time, which changed four more rules:

- A reading between two of its presses no longer goes out as the pilot's change.
- A newer value for the same entry waits for the running function, then aims from where it lands. It used to cut the function short and aim from a value never reached.
- An event's token lasts until 1s after the write's last action.
- The stream holds every later change until that last action.

**Watch for:**

- A pilot's own change arriving up to 1.5s late, on a control whose write function was still waiting to read back. That's the first rule's price.
- Everything after one change arriving late. A long `wait()` in that entry's function holds the stream.
