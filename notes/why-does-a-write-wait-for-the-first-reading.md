---
title: A write waits for its entry's first reading, since a toggle can't tell which way to go without one
kind: decision
about: [sync/engine/writes, sync/catch-up]
date: 2026-10-18
rests_on: [what-does-subscribing-to-an-input-event-report]
code: [src/engines/sync-engine/src/state.rs]
---

The 58P's battery and beacon are toggles on input events.
Written blind in a catch-up, they could flip the wrong way.

Entries that fire or count have no reading to wait for, and are written at once.

## History

- 2026-10-18: An input event whose first reading hadn't come was written anyway.
