---
title: One call into the sync engine takes at most 110µs, of the 1ms a handler may take
kind: finding
about: [sync/engine]
date: 2026-10-25
evidence: measured
seen_on: [our development machine]
code: [src/engines/sync-engine/tests/engine.rs]
---

In a release build, over 3,000 entries, an arrival and a frame each took at most 110µs.
Compiling 300 write functions took 2.04ms to 2.30ms.
Running 100 write functions takes about 75µs.

In the sim, the core's slowest input in a whole flight was 4.6ms, while the 58P's profile loaded (2026-11-09).
[Loading has been made faster since](how-long-does-loading-a-profile-take.md).
