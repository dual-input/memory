---
title: The sim reports some input events twice, exactly one frame apart, and a held key once
kind: finding
about: [sim/input-events, aircraft/pa-24, aircraft/a220]
date: 2026-11-09
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999]
code: [experiments/areas/sync/p03-double-fire.mjs]
---

In the PA-24:

| | Frame rate | Reported twice | Apart |
| --- | --- | --- | --- |
| About 10 switches, a second apart | 31.0 fps | 7 of 9 | 32ms to 34ms, 1 frame |
| The same, with the rate capped | 21.0 fps | 7 | 49ms to 50ms, 1 frame |
| A starter key and a button, each held 3s | 20.4 fps | the starter | 51ms, 1 frame |

A held key or button reports one press and one release, with no repeats.

In an earlier run, 52 of 53 pairs with the same name and value were 17ms to 40ms apart, and the other was a real repeat, 261ms later (measured on MSFS 2024, 2026-08-23, in fsc-editor).

The A220's taxi lights reported twice too, and [our filter](how-is-an-input-event-reported-twice-filtered.md) let one through (2026-11-09).

Other aircraft, and frame rates below 20 fps, [haven't been measured](does-the-double-fire-filter-hold-elsewhere.md).
