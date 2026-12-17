---
title: The check waits 1.5s because the slowest thing an entry reads, an instrument's value, is read every 250ms
kind: decision
about: [sync/engine/writes]
date: 2026-11-10
rests_on: [how-soon-does-a-write-show-in-the-cockpit, what-do-the-fenix-a320s-lights-show]
code: [src/engines/sync-engine/src/lib.rs]
---

Most writes show within two frames, and the Fenix's switches in about 130ms.
1.5s leaves a wide margin over an `instrument()` read every 250ms.
The user kept it on 2026-11-10, after the first session in the sim.

`CHECK` is used in two more places, so change them together:

- State sync waits as long after a load before it can give a catch-up, for every first reading to come.
- The profile extension's Sync log notes a local change this long after a Run (`CHECK` in `tools/profile-builder/src/serve/sync_log.rs`).

## History

- 2026-11-10: The number was there for the Fenix's battery lamp, which lit 1.2s after its switch was written. The lamp turned out to show something else, and a profile reads the switch it writes, not a lamp.
- 2026-10-16: 500ms was the first idea, for an entry that reads the variable it writes.
