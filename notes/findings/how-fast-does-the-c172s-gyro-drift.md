---
title: How fast does the C172's gyro drift?
about: [aircraft/c172]
date: 2026-11-29
evidence: measured
seen_on: ["MSFS 2024, version not recorded"]
---

About 7° an hour, measured on the ground with the engine idling. That is about 0.002° a second, too slow to see, but it never stops.

The gyro is the spinning part that drives the heading indicator, the round compass card in the steam-gauge [Cessna 172](../../parts/aircraft/c172.md). As it drifts, the card slowly stops matching the magnetic compass, so a pilot resets it with a knob from time to time.

## What was measured

All readings are from one session on 2026-11-29, in MSFS 2024, in the C172SP Classic Passengers. The value read is `A:GYRO DRIFT ERROR:0`, which is the heading the card shows minus the aircraft's actual magnetic heading.

| Situation | Reading | Time | Rate |
| --- | --- | --- | --- |
| Engine idling | 0.740° to 0.856° | 60s | about 7° an hour |
| Engine idling, after the card was turned by 7° | 8.480° to 8.519° | 20s | about 7° an hour |
| Engine off | Varied by a few thousandths of a degree | 5s | No steady drift |

With the engine idling, the reading rose by 0.009° or 0.010° every 5 seconds. With it off, the card stood still, and the reading changed only because the aircraft's own heading wavered slightly.

## What it shows

**The drift is the setting to sync.** The card's heading changes with every turn of the aircraft, so it can't show what the pilot set. Nor can the knob, whose input event, `B:INSTRUMENT_GYRO_DRIFT`, only reports the card's heading, divided by 3.6. Its preset `B:INSTRUMENT_GYRO_DRIFT_Set` takes a heading in degrees instead, and lands on a whole one, so an entry that read the one and wrote the other would set the wrong heading: in a playback that wrote 42.5 into it, the card went to 42°, which the input event read as 11.667. The drift can: turning the knob changes it. `K:GYRO_DRIFT_SET` adds its value to the drift, so sending 5 turns the card by 5°. Dual Input sends whole degrees.

**It needs a tolerance.** The value changes all the time, so without one Dual Input would send it up to 20 times a second for the whole flight. A [tolerance](../how-it-works/how-does-a-tolerance-work.md) makes it wait until the drift has moved far enough. The C172's test profile uses 0.5°, which at this rate means one message about every 4 minutes. The first design used 0.1°, or one about every 51 seconds.

**The pilot flying's gyro counts.** Each PC's gyro drifts by itself, so the profile gives this control to the pilot flying, and the other cockpits follow it.

## What isn't known

- The rate in flight, or at higher engine power.
- Whether the card holds still on a following PC, where Dual Input freezes the aircraft and sets its heading. If it does, each turn would look like drift, and the card would be put back again and again. A test was planned, but the record has no result.

## Where to check

- The readings: `experiments/areas/profiles/results/2026-11-29-c172-heading-indicator.txt`
- The profile entry: `gyro_drift` in `tools/test-profiles/aircraft/asobo-c172sp.yaml`
