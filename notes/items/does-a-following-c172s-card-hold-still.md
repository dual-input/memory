---
title: Does a following C172's heading card hold still?
about: [aircraft/c172, sync/engine/readings]
date: 2026-11-30
type: test
status: new
needs: [sim]
---

We don't know whether the card turns with the aircraft on a PC that follows. The card is the compass dial of the heading indicator in a [Cessna 172](../../parts/aircraft/c172.md) with round gauges. On a following PC, Dual Input freezes the aircraft and sets its heading to match the pilot flying's, so the sim may not turn the card as it would in normal flight.

If the card holds still, it would move in jumps of about 1° through every turn the pilot flying makes, rather than smoothly. Dual Input syncs [the gyro's drift](../findings/how-fast-does-the-c172s-gyro-drift.md), the difference between the card and the aircraft's magnetic heading. With a still card, every turn would look like drift, and the card would be put back again and again until the turn ended.

One reading suggests that it could. With the aircraft cold and dark, the card stayed put while the heading moved, and the drift changed by as much. But the heading moved by less than 0.01°, and the gyro wasn't running.

## What to test

With the engine running, so that the gyro spins:

1. Freeze the C172 and write its heading through a turn, as Dual Input does on a following PC. Read `A:GYRO DRIFT ERROR:0` every frame. If it stays about the same, the card turns with the aircraft.
2. With the aircraft still frozen, send `K:GYRO_DRIFT_SET` once with a value of 5, and count the frames until the drift shows it.

The script for this hasn't been written.

Two more checks are left from the work on [tolerance](../how-it-works/how-does-a-tolerance-work.md), the small difference that Dual Input overlooks, which is 0.5° for this control. They fit the same flight, with the C172 as the aircraft being flown and a second pilot connected:

- The heading indicator is sent only when its drift passes the tolerance.
- One click of its knob, which is 1°, reaches the other pilot as one change.

A related bug, [the card being put back over and over](a-following-c172-keeps-putting-its-heading-card-back.md), comes from rounding and doesn't need a turn.
