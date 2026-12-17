---
title: The PC that takes control writes each entry the pilot flying owns at the old pilot's last value, except toggles
kind: how it works
about: [sync/engine/who-sends]
date: 2026-11-17
code: [src/engines/sync-engine/src/state.rs]
---

While a PC follows, its own aircraft can move the levers and the trim away from the pilot flying's.
So as control arrives, `Engine::took_control` writes every entry with `owner: pilot_flying` whose reading differs from the synced value, once, with nothing checked.

Left out:

- a `toggle`, since one still on its way would be flipped back, and only a pilot moves a switch
- an entry that's read-only, or that stopped syncing

From then on this PC may send those entries, so it stops putting them back, and each lever stays where the old pilot had it until the new one moves theirs.

On a 58P with its autopilot engaged, the trim doesn't stay where this puts it ([the 58P's trim and bank jump after a handover](the-58p-banks-and-trims-by-itself-after-a-handover.md)).

## History

- 2026-11-17: Nothing was written as control passed, and the new pilot flew with whatever their own autopilot had done to the trim.
