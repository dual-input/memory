---
title: "The A350's heading syncs by writing `L:INI_HEADING_DIAL`, since the stock heading is an output its own module writes over"
kind: finding
about: [aircraft/a350]
date: 2026-10-05
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, inibuilds-aircraft-a350]
code: [experiments/areas/sync/p04-a350-heading.mjs]
---

Powered, on a runway, read every frame:

- `K:HEADING_BUG_SET` showed in the stock heading within 2 frames and was back at the dial's value 1 to 4 frames later. The dial never moved.
- A value written into `L:INI_HEADING_DIAL` stayed, and the stock heading followed 2 to 3 frames later.
- Commands through `L:INI_HEADING_DIAL_UP_COMMAND` accelerate: ten of them moved the dial 30°, so counting commands doesn't count degrees.

## History

- 2026-10-05: An earlier test the same day read the stock heading going back as the aircraft being unpowered. It does so powered too.
