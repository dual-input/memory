---
title: The Fenix A320's knobs are counters, and a jump of 10 turns the knob 10 detents at once
kind: finding
about: [aircraft/fenix-a320]
date: 2026-10-05
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, fnx-aircraft-320 2.4.0.4720]
code: [experiments/areas/sync/p02-stepped-writes.mjs]
---

`L:E_FCU_HEADING` goes up by 1 for each detent of the heading knob.
Written +1 and then +10, the heading went from 0 to 1 and then to 11, 255ms and 203ms after each write.

So the whole difference goes as one write.
Writing the pilot flying's *counter* would turn the knob by the gap between the two PCs' counters, so an entry reads the heading and writes the counter, or counts the counter's changes.
