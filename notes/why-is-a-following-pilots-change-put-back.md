---
title: A change a PC may not send is put back, since a following pilot's throttle would otherwise spool up their own engine
kind: decision
about: [sync/engine/who-sends]
date: 2026-10-13
rests_on: []
code: [src/engines/sync-engine/src/state.rs]
---

FS Copilot puts nothing back: a following pilot's throttle stays where their hand left it until the pilot flying next moves theirs.

Putting back also covers a cockpit that's catching up, where the aircraft restoring its own switches would otherwise undo what was just written.
One rule does both.

A lever whose hardware axis jitters is put back for as long as it jitters.
Inside a dead zone set in MSFS the pitch axis fires nothing (measured on MSFS 2024, 2026-10-01).
The throttle, propeller, and mixture axes are unmeasured.
