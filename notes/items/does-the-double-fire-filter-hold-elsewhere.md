---
title: Does the double-fire filter hold in other aircraft?
about: [sync/engine/events, sim/input-events]
date: 2026-11-09
type: test
status: new
needs: [sim]
code: [src/engines/sync-engine/src/events.rs]
---

The sim often reports one press of a cockpit control twice. Dual Input [drops the second report](../how-it-works/how-is-an-input-event-reported-twice-filtered.md) if it has the same value and comes within 3 frames and 200ms of the first. If a second report came later than that, the other cockpit would get two presses, and a toggle would end up back where it started.

Those limits rest on [measurements in one aircraft](../findings/does-the-sim-report-an-input-event-twice.md), the A2A PA-24 Comanche. We chose them from a first set whose frame rate nobody noted, then checked them at 20 to 31 frames a second. In that check, each second report came exactly one frame after the first.

To check:

- **Other aircraft:** does the sim report presses twice there too, and does the second report come within 3 frames?
- **Between 5 and 20 frames a second:** does it still come one frame later?

Below 5 frames a second there's nothing to check. One frame then lasts longer than 200ms, so both reports get through. We accepted that, because a longer limit could drop a pilot's real second press.

The script that measured the PA-24, `experiments/areas/sync/p03-double-fire.mjs`, is a good place to start. The limits are `DOUBLE_FIRE_FRAMES` and `DOUBLE_FIRE_MOST` in `src/engines/sync-engine/src/events.rs`.
