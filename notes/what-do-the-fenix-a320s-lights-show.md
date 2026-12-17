---
title: The Fenix A320's switch lights depend on other switches too, so a profile should read the switch
kind: finding
about: [aircraft/fenix-a320]
date: 2026-11-09
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, fnx-aircraft-320]
---

Turning battery 1 on lit battery 2's OFF light 1,234ms later, and only while battery 2 was off.
The switches themselves took a write in about 130ms.

A test profile that read the lights was flagged for writes that had landed.

The APU master's ON light came on whatever order its switches were written in, so this aircraft can't show whether catch-up's order matters.
