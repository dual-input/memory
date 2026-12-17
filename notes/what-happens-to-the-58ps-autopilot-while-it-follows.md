---
title: While a 58P follows, its autopilot keeps steering an aircraft it can't move, winds up, and lets go into a bank and a trim run as it takes control
kind: finding
about: [aircraft/baron-58p, sim/autopilot]
date: 2026-11-19
evidence: measured
seen_on: ["MSFS 2024, version not recorded", bksq-aircraft-baronpro 0.1.1]
code: [experiments/areas/flight-model/p40-handover-autopilot/]
---

On a following machine, the aircraft is frozen and we write its position.
Its autopilot doesn't know.

- Through the last 10s of following in heading and altitude hold, it held the aileron at 14.6% to 21.4% toward a bank the aircraft never reached.
- As it was let go, the trim ran from -3.7% to +38.7% in one run and from -6.1% to -55.1% in another, within 0.5s. The bank reached 7° to 8°, and it was back on heading and level after about 9s, within 110 ft.
- In a session the day before, the bank reached 16.0° and 23.8°, and the trim fell to -77% and -62% before it came back.
- With the autopilot off, nothing moved.
- It also happens behind a pilot whose aircraft moves: in the first flight with friends the trim ran to -91% within 0.5s of one handover.

The KFC 150 is the sim's own autopilot.
The sim resets one of its controllers only after 10 frames of not running, so one that never stops keeps what it has built up (documented in the SDK's `systems.cfg` page).

Our writes can't hold the trim while it follows either.
In one session it ran to full nose-down against them.

[What we might do about it](the-58p-banks-and-trims-by-itself-after-a-handover.md).
