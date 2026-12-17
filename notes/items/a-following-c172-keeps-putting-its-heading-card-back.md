---
title: A following C172's heading card is put back over and over
about: [sync/engine/readings, aircraft/c172]
date: 2026-11-30
type: bug
status: later
minor: true
---

The heading card is the compass dial in the steam-gauge [Cessna 172](../../parts/aircraft/c172.md). It's driven by a gyro that [slowly drifts](../findings/how-fast-does-the-c172s-gyro-drift.md), differently on each PC, so Dual Input keeps turning the other pilot's card to match the pilot flying's. It can only turn it by whole degrees, so the card can end up as much as 0.5° off. That causes two small faults:

- **Corrections that do nothing.** The profile's [tolerance](../how-it-works/how-does-a-tolerance-work.md) says how far off the card may be before it's put back. If that's less than 0.5°, the card can be too far off to leave alone, yet too close for a whole degree to help. Each time its gyro drifts by the tolerance again, Dual Input puts it back with a turn of 0. The pilot sees nothing, but each one adds a row to the Sync log, the profile extension's list of what Dual Input did.
- **A short overshoot.** If a change from the pilot flying arrives 1 or 2 frames after the card was put back, the new turn is worked out from the reading before it. The card goes 1° too far for about 4 frames.

The published profile's tolerance is 0.5°, right at the edge, so the first fault should be rare with it. The overshoot doesn't depend on the tolerance, but needs two corrections to fall almost together.

A profile's author can meet the first fault with any control that Dual Input can't set to within its tolerance. A write function can call `expect()` to say what value it will really reach. Without that, the result looks like a change made in that cockpit, and is put back or sent to the crew. The C172's function does call it, but a following pilot's card is still compared with the pilot flying's value, so `expect()` alone doesn't prevent the empty corrections.

The profile entry is `gyro_drift`. The tests' copy of the profile is `tools/test-profiles/aircraft/asobo-c172sp.yaml`, and the published one is in a repository of its own, `dual-input/profiles`. The put-back is in `local_change` in `src/engines/sync-engine/src/state.rs`.
