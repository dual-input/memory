---
title: Reaching the sim moves to `sim-variables`
kind: change
about: [sync/state-sync]
date: 2026-11-23
commits: [427a6972]
code: [src/platform/sim-variables/src/lib.rs, src/engines/sync-engine/src/once.rs]
---

Reading and writing the sim by name moved from state sync to the platform's `sim-variables`, for every feature to use.

The profile extension needed to show live values and run single writes, through the same routes.

The code moved as it was, and broke in four ways that owning it had hidden: the order panels were answered in, when the connection closes, which panels exist, and an engine that put things back though it was only meant to run single writes.
So `sim-variables` has a connection of its own that lasts one flight, and the engine can be loaded to only do what it's asked (`Engine::load_only_asked`).

The engine also gained `write_once` and `plan`, for the extension's Run and its preview.
