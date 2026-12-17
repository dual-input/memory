---
title: Does a following C172's heading card hold still?
kind: item
about: [aircraft/c172, sync/engine/readings]
date: 2026-11-30
type: check
status: new
needs: [testing]
---

Check whether it holds still while we write the aircraft's heading.

Cold and dark, the card stayed put while the heading moved, so the drift changed by as much.
A following card that does the same would be put back at each step of the pilot flying's turn.

With the engine running, read `A:GYRO DRIFT ERROR:0` every frame while the C172 is frozen and its heading is written through a turn.
Then send one `K:GYRO_DRIFT_SET` of 5, and count the frames until it shows.

Left over from the work on tolerance, with two more checks for the same flight: the heading indicator is sent only as its drift passes the tolerance, and one detent of its knob arrives as one change.
