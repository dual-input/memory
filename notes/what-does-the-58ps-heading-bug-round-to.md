---
title: The 58P's heading bug rounds to the nearest 1/16,384th of a turn, so 1° reads back as 1.0107°
kind: finding
about: [aircraft/baron-58p]
date: 2026-11-18
evidence: measured
seen_on: ["MSFS 2024, version not recorded", bksq-aircraft-baronpro 0.1.1]
---

100° read back as 99.997559° and 253° as 252.993164°, which is rounding to nearest, not up.

It's the sim's own template that does it, `p0 dnor 360 / @16k * (>K:2:AP_HEADING_BUG_SET_EX1)` (read in the MSFS 2024 SDK 1.8.1, `Instrument_Subtemplates.xml`), so any aircraft built on that template does the same.

The profile's write function gives the rounded value to `expect()`.
Without it, the write counts as never landed: the pilot gets a warning, and the reading [goes to the crew as their own turn](why-does-a-reading-on-a-write-functions-way-wait.md) once the check gives up.
