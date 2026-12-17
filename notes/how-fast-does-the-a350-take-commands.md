---
title: The A350 takes at most one command every 2 frames, so its profile paces steps at 2 frames or more
kind: finding
about: [aircraft/a350, sync/engine/writes]
date: 2026-11-09
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, inibuilds-aircraft-a350]
code: [experiments/areas/sync/p02-stepped-writes.mjs]
---

On the captain's altimeter setting, 1 hPa a command:

- two commands in one frame moved it 1 hPa
- ten, one a frame, moved it 5 hPa
- ten at 2 frames apart moved it 10 hPa, in 882ms (in state sync's session, 2026-11-09)

At the engine's default pace of one step a frame, every other step would be lost.
