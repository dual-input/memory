---
title: In our first flight with friends, the 58P drifted after a handover because its heading bug was jammed at 1°
kind: finding
about: [aircraft/baron-58p, sync/engine/writes]
date: 2026-11-17
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1]
---

Two pilots on two PCs flew one 58P through 13 handovers on 2026-11-11, and after a handover with the autopilot engaged it turned away by itself.

Replaying both recordings with a log line for each reading and write showed why:

- The host's heading bug took our first write, 1°, and none of the 39 after it. Our module called presets with [a call that jams them](why-does-fsvarsbvarcall-jam-an-input-event.md).
- The other pilot flew 253° in heading mode. The host took control in heading mode, and their aircraft turned toward its own bug, from 253° to 309° in 11s.
- Only one warning ever showed, for the first write, because an entry was flagged once a load and 1° reading back as 1.0107° looked like rounding.

The same replays explained the flight's other misses:

- **Altitude hold and vertical speed mode undid each other**, since [a toggle decided from a reading that was about to change](why-do-writes-that-read-the-cockpit-wait-in-the-engine.md).
- **The trim never matched**, since [the following autopilot kept trimming](what-happens-to-the-58ps-autopilot-while-it-follows.md).
- **The vertical speed target came back from the following PC**, which [its own autopilot had set](a-following-autopilot-sends-its-own-targets.md).
- **The cowl flaps missed once at preflight's end**, and [nobody knows why](why-did-the-cowl-flaps-miss-at-preflights-end.md).

With the heading bug fixed, the 58P still [banks for a few seconds after a handover](the-58p-banks-and-trims-by-itself-after-a-handover.md), from another cause.

The readings are in Dual Input's repository, `record/areas/sync/results/2026-11-16-flight-with-friends-replayed-writes.txt`.

## History

- 2026-11-16: Three leads fitted the two logs: the following sim's own autopilot, the 58P profile's entries, and a check that came too early. The replays ruled all three out for the drift.
