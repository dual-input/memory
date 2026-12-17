---
title: Shadow values wait for preflight's end
kind: change
about: [sync/engine/shadow-values, sync/state-sync]
date: 2026-12-15
commits: [02e8afab, 23bd3364]
code: [src/engines/sync-engine/src/state.rs, src/features/state-sync/core/src/lib.rs]
---

A shadow value doesn't count until preflight ends, and every pilot's checklist lists the controls that have one.

A pilot who set a knob to its default during preflight, as the checklist asks, saw it turn back when the flight started.
The turns had been counted, so the shadow was off by as many steps the other way.

The checklist was the pilot flying's alone.
It's every pilot's now, because each PC steps from its own shadow value.
It also takes items the profile's author writes.

**Watch for:** a counted control that's off by the same amount all flight. Its pilot left it off its default at the start.
