---
title: Entries can have a tolerance
about: [sync/engine/readings]
for: [profile authors]
date: 2026-11-30
commits: [739101b3]
code: [src/engines/sync-engine/src/state.rs]
---

Dual Input can now sync a control whose value drifts by itself, without sending every bit of the drift to the rest of the crew. The control's entry, its description in the aircraft's profile, can have a tolerance: how far the value may move before it counts as a change.

We made it for the C172's heading indicator, whose gyro [drifts about 7° an hour](../findings/how-fast-does-the-c172s-gyro-drift.md), and for fuel, which burns all flight. Without a tolerance, a value like that could go out up to 20 times a second, and the other PC would keep correcting its own drift. The price is that a pilot's change smaller than the tolerance may not reach the other cockpit. [How a tolerance works](../how-it-works/how-does-a-tolerance-work.md) has the rules.

## A change for every entry

This came with it, and holds for entries without a tolerance too:

- **A write function sees where its last write will land.** A write function is a profile's own JavaScript for setting a control, and it can look at the control's value in `state`. It used to get the last reading there. Two changes can arrive before the sim shows the first, so a function that turns a knob by the difference could add the first turn twice.

The checks in the sim hadn't run when this was built. [Does a following C172's card hold still?](../items/does-a-following-c172s-card-hold-still.md) has them.
