---
title: State sync is the feature that joins the sync engine to the sim, the cockpit stream, and the session
kind: overview
name: State sync
also: [state-sync]
date: 2026-12-17
code: [src/features/state-sync/]
---

It makes an engine when a profile loads and drops it at the unload.
In between it hands the engine what the sim reports and what the crew sends, and carries out each answer.

- [How it reaches the sim](../../notes/how-does-state-sync-reach-the-sim.md)
- [What a pilot sees of it](../../notes/what-does-a-pilot-see-of-sync.md)

| File | Holds |
| --- | --- |
| `lib.rs` | What it registers, and each handler |
| `carry.rs` | Carrying out the engine's answers |
| `notices.rs` | The "Couldn't sync" card |
| `watch.rs` | The engine's watches, as sim variables takes them |
