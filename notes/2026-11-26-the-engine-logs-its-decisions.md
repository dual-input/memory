---
title: The Sync log shows each decision
kind: change
about: [sync/engine]
date: 2026-11-26
commits: [82c0d5c0]
code: [src/engines/sync-engine/src/lib.rs, src/engines/messages/src/sync.rs]
---

The engine can say each step it takes for an entry, which VS Code's Sync log shows, and the code and the log share their words.

Each cause gets a row, and each decision about it a step: `arrived`, `waits for`, `writes`, `pending`, `read back`, `landed`.
It costs one check a decision while no extension is connected.

Some words changed in the code to match: `synced` for what was "the value it holds", `waiting` and `awaiting_reading` for what were both "held", and "read back" for what was "echo".
Older text, such as the design in `record/`, uses the old ones.

Rows count whether the log is on or not, so a replay numbers them as the flight did.
