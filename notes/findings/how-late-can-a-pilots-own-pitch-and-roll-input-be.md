---
title: How late can a pilot's own pitch and roll input be?
about: [flight-model, aircraft/baron-58p]
date: 2026-10-06
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1]
code: [experiments/areas/flight-controls/p02-input-delay.mjs]
---

About 150ms, in the Black Square [Baron 58P](../../parts/aircraft/baron-58p.md) at cruise. With the yoke's input held back and passed to the aircraft late, the pilot found it flyable 150ms late and not flyable 300ms late. That's one pilot, in one run, in one light twin. An airliner, slower to answer its controls, may take more, but nobody has tried one.

## Why it was asked

Two pilots flying with their inputs mixed, as in a real cockpit, was [an idea we've since dropped](../items/mix-both-pilots-flight-controls.md). The pilot not flying would move their own yoke, their input would travel to the flying PC, be mixed there with the pilot flying's, and the aircraft's answer would travel back to them. So they'd see the result of their own input late by the trip both ways, plus the time a following PC [draws the aircraft behind](../decisions/why-does-a-following-aircraft-trail-by-400ms-and-ease-over-3s.md), 400ms today.

## How it was measured

On 2026-10-06, in the 58P at about 3,650 ft and 168 kt with the autopilot off, a probe [masked](../../parts/sim/simconnect/masking.md) the yoke's `K:AXIS_ELEVATOR_SET` and `K:AXIS_AILERONS_SET` at 10,000,000 and sent each value back after a delay, at 10,001,000, where it [reaches the sim's own controls](at-which-priority-does-a-sent-back-input-reach-the-aircraft.md). With no delay, the probe sent back all 289 events it got, and the yoke followed.

The pilot flew six steps of about 50 seconds each, a hold, a 60° turn, and a hold, with the delays in an order they weren't told, and judged each:

| Delay added | The pilot's verdict | Altitude off the step's start, largest / typical (RMS) |
| --- | --- | --- |
| 0ms | flyable | 16 / 10.5 ft |
| 150ms | flyable | 55 / 36 ft |
| 300ms | not flyable | 69 / 36 ft |
| 500ms | not flyable | 145 / 90 ft |
| 700ms | not flyable | 62 / 35 ft |
| 1,000ms | not flyable | 157 / 99 ft |

The steps were flown 700, 1,000, 500, 0, 300, and 150ms. The altitude doesn't grow evenly with the delay, so it's the verdicts that answer the question, not the numbers.

The probe also counted reversals in vertical speed and in the yoke, and how far each turn overshot its heading. The reversals came out 0 at every delay because of a bug in the counting, and the run saved no samples, so they can't be worked out again. The overshoots read 0 at every delay too, which, with no samples, can't be checked either.

## What it means

A pilot not flying who flies through mixed inputs needs the whole extra delay near 150ms. The trip both ways plus a 400ms drawing delay is far past that. Mixed inputs would need a much shorter drawing delay and a partner close by on the network, or the pilot's own input applied on their own PC first, before it goes to the flying PC.

## What isn't known

- Other pilots, other aircraft, and delays between 150 and 300ms.
- Whether the throttle or rudder take more delay than pitch and roll. Only the yoke was delayed.

## Where to check

`experiments/areas/flight-controls/results/p02-input-delay-2026-10-06-20-42-49.txt`.
