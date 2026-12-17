---
title: The 58P banks up to 8° and runs its trim for a few seconds after a handover with the autopilot engaged
kind: item
about: [aircraft/baron-58p, sync/engine/who-sends]
date: 2026-11-19
type: bug
state: later
code: [src/engines/sync-engine/src/state.rs]
---

[Its autopilot winds up while it follows](what-happens-to-the-58ps-autopilot-while-it-follows.md).
Our write of the trim as control passes doesn't hold it.

The lead: as control passes, turn the autopilot off for more than 10 frames and on again in the same modes, so each of its controllers starts from the aircraft as it is.
On the 58P that also means setting the flight director and the modes again, which a disengage clears.

The probe that would try this, `experiments/areas/flight-model/p40-handover-autopilot/`, hasn't run in its latest form.

The user kept it as a known limit on 2026-11-19.
