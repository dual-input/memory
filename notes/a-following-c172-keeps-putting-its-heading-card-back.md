---
title: A following C172 can put its heading card back over and over with a turn of 0, and overshoot by 1° for a few frames
kind: item
about: [sync/engine/readings, aircraft/c172]
date: 2026-11-30
type: bug
state: later
---

Its knob turns in whole degrees, so a write lands up to 0.5° off.
When that's further than the entry's tolerance:

- each time its own gyro drifts by the tolerance, the entry is put back with a turn of 0, a row in the Sync log each time
- a change that arrives 1 or 2 frames after a put-back works out its turn from the old reading, and overshoots by 1° for about 4 frames

The published profile's tolerance is 0.5°, right at the edge.

The same limit holds for any entry whose write lands further off than its tolerance without saying so through `expect()`.
