---
title: Write functions compile at their first run
kind: change
about: [sync/state-sync, sync/engine/writes]
date: 2026-11-26
commits: [c575691e]
code: [src/engines/sync-engine/src/script.rs, src/features/state-sync/core/src/lib.rs]
---

A write function compiles at its first run, and the next profile's JavaScript runtime starts ahead of time.

[Loading the 58P's profile](how-long-does-loading-a-profile-take.md) took longer than the 1ms a handler has.

**Watch for:** a function that doesn't compile now stops its entry at its first write, minutes into a flight, rather than at the load. Only a bundle our builder didn't make can hold one.
