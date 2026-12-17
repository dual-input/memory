---
title: A following C172's heading card is put back over and over
kind: item
about: [sync/engine/readings, aircraft/c172]
date: 2026-11-30
type: bug
status: later
minor: true
---

The put-backs can have a turn of 0, and the card can overshoot by 1° for a few frames.

The C172's heading knob turns in whole degrees, so a write lands up to 0.5° off.
When that's further than the entry's tolerance:

- each time its own gyro drifts by the tolerance, the entry is put back with a turn of 0, a row in the Sync log each time
- a change that arrives 1 or 2 frames after a put-back works out its turn from the old reading, and overshoots by 1° for about 4 frames

The published profile's tolerance is 0.5°, right at the edge.

The same limit holds for any entry whose write lands further off than its tolerance without saying so through `expect()`.
