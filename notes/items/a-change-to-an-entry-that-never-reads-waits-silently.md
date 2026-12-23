---
title: A change to an entry that never reads waits silently
about: [sync/engine/writes]
date: 2026-12-17
type: bug
status: new
code: [src/engines/sync-engine/src/state.rs]
---

When a crew member moves a control that this PC has never been able to read, the control here doesn't follow, and the pilot gets no "Couldn't sync" card. We found this by reading the code on 2026-12-17, and haven't seen it in a flight.

Dual Input [doesn't set a control until it has read it once](../decisions/why-does-a-write-wait-for-the-first-reading.md), so that it never flips a switch blind. Until then, the change waits. What happens if no reading comes depends on the case:

| Case | What happens |
| --- | --- |
| The sim refuses to read the control | The change is dropped |
| A gauge has the control, but the value isn't where the profile says | The change is dropped. The pilot gets a card when the reading fails, usually as the profile loads, and not again for later changes |
| No cockpit panel has the gauge, during a [catch-up](../../parts/sync/catch-up.md) | Dual Input gives up 1.5 seconds after the catch-up starts, and the pilot gets a card |
| No cockpit panel has the gauge, for a change made in flight | **The change waits, and nobody is told.** The wait ends only if a reading comes after all, at this PC's next catch-up, or when the profile loads again |

The last two rows are about entries in the aircraft's profile that read a value from inside a gauge, written `instrument()`. If no panel in the cockpit holds that gauge, Dual Input gets neither a value nor an error, so it can't tell that no reading is coming. The crew member's PC must have read the control to send the change. So this needs two cockpits that differ in that gauge, or a PC where Dual Input couldn't load into the cockpit's panels at all, whose pilot is told "Cockpit screens aren't syncing".

Other controls aren't held up. A profile's author can see the wait in the profile extension's [Sync log](../../parts/profile-extension/sync-log.md), as "waits for a first reading".

In `src/engines/sync-engine/src/state.rs`, `write_now` keeps the change in `awaiting_reading` and reports it to the cockpit stream as done. `check`, which flags writes that never landed, looks only at `pending`, so it misses this one. `unread_catch_up` is what gives up during a catch-up, and covers only a catch-up's own writes.
