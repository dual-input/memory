---
title: The C172's heading indicator keeps its setting as the gyro's drift, which moved about 7° an hour by itself
kind: finding
about: [aircraft/c172]
date: 2026-11-29
evidence: measured
seen_on: ["MSFS 2024, version not recorded"]
---

With the engine idling, `A:GYRO DRIFT ERROR:0` rose from 0.740° to 0.856° in 60s, by about 0.01° every 5s.

The knob has no value of its own: its input event reads the card, which turns with the aircraft.
So the profile reads the drift, and writes the difference with `K:GYRO_DRIFT_SET`, which adds whole degrees to it.

This is what [tolerance](how-does-a-tolerance-work.md) was made for.
