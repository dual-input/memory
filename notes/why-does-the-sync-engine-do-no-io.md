---
title: The sync engine reads no clock and touches no sim or network, so tests, the bench, the profile extension, and a replay all run the same code
kind: decision
about: [sync/engine]
date: 2026-10-16
rests_on: []
code: [src/engines/sync-engine/src/lib.rs, src/engines/sync-engine/src/once.rs]
---

Each call brings the time and the session's facts (`Ctx`), and the engine answers with what to do (`Out`).
Everything that waits counts the sim's frames and their stamps, which state sync hands in.

That gives:

- tests that run a whole exchange between two cockpits in microseconds, with no core
- the profile extension's Run and its preview, which use the engine's own write code, so the preview is what Run then sends
- replays of a real flight's recording, which take the same decisions again

The cost is that state sync has to carry every answer out itself.
