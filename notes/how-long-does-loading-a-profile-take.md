---
title: Loading the 58P's profile takes about 950µs of the core's loop, since the JavaScript runtime and its functions start elsewhere
kind: finding
about: [sync/state-sync, sync/engine/writes]
date: 2026-11-26
evidence: measured
seen_on: [our development machine]
code: [src/features/state-sync/core/src/lib.rs, src/engines/sync-engine/src/script.rs]
---

A handler has 1ms.
The load took 1,500µs, of which 200µs went on starting the runtime and 350µs on compiling 18 functions.
State sync now starts a spare runtime ahead of the next load, and a function compiles at its first run.

With 183 state entries and 41 events, the 58P's is our largest profile, so there's little room left for a bigger one.

## History

- 2026-11-26: It took about 1,500µs, over the 1ms.
