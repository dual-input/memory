---
title: Reloading a profile mid-press leaves the button down
about: [sync/engine/writes]
date: 2026-12-02
type: bug
status: later
minor: true
---

If an aircraft's profile reloads while Dual Input is holding a cockpit button down, the button is never released. It stays down until someone presses it.

Some buttons have to be held to work. To repeat such a press in another cockpit, the profile's [write function](../how-it-works/how-does-a-write-function-run.md) pushes the button, calls `wait()`, and then releases it. The release waits in the [sync engine](../../parts/sync/engine.md), which is replaced when the profile reloads, so whatever was still to be sent is lost. A knob being turned step by step loses its remaining steps in the same way.

It should be rare. A profile reloads in flight when its author saves their work in a test session, which reloads it for the whole crew, and that has to happen at the moment a button is held. The button also stays down if the session ends, or the pilot leaves it, at that moment, since the profile unloads then too. That moment is as long as the wait: 1.6 seconds for the longest one in our test profiles, the BARO button in `tools/test-profiles/modules/asobo_autopilot_as140.yaml`.

We noted this as a known limit when [`wait()` was built](../changes/2026-12-02-write-functions-can-wait.md), on 2026-12-02. The engine is dropped in `unload` in `src/features/state-sync/core/src/lib.rs`, which sends none of the actions left.
