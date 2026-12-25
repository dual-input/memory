---
title: Can a program keep the pilot's own controls out of the sim?
about: [sim/simconnect/masking]
date: 2026-10-06
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1, "PMDG 777-300ER, version not recorded", "A2A PA-24-250, version not recorded"]
code: [experiments/areas/flight-controls/p01-mask.mjs]
---

Yes, for controls bound in the sim's own settings. A program connected through SimConnect that [masks](../../parts/sim/simconnect/masking.md) the axis events of the yoke and throttle at 10,000,000, the highest priority that can mask, held both still in the Black Square Baron 58P and the PMDG 777, and the aircraft's input events for them stopped too. The controls came back as soon as the program cleared its mask, and also when its process was killed with no cleanup, so a crashed program leaves the pilot with working controls.

Two things get past it. An aircraft whose own code masks at the same priority, such as A2A's PA-24, is ahead unless the program got there first, which is [how a program gets its mask ahead of an aircraft's](how-does-a-program-get-its-mask-ahead-of-an-aircrafts.md). And a lever driven by a tool such as SPAD.neXt, which sets the aircraft's input event itself and fires no key event, [isn't held back at all](does-masking-hold-back-a-lever-spad-next-drives.md).

Dual Input masks nothing yet. These tests were for two ideas: [picking up the levers as control passes](../items/pick-up-the-levers-as-control-passes.md), which isn't built, and [mixing both pilots' flight controls](../items/mix-both-pilots-flight-controls.md), which we dropped.

## What a mask held back

Measured on 2026-10-01, with a probe outside the sim masking at 10,000,000 and the pilot moving the hardware on our development machine, in windows of 5 seconds:

| Aircraft | Masked | With the mask on | After |
| --- | --- | --- | --- |
| Baron 58P, whose flight controls are the sim's own | `K:AXIS_ELEVATOR_SET`, and `K:AXIS_THROTTLE1_SET` and `2` | The yoke and throttle moved 0% of their free range. The probe heard every event: 103 for the elevator, 335 and 342 for the throttles | Cleared: 104% and 100%. Killed: 104% and 98% |
| PMDG 777 | The yoke's and throttle's axis events | Its own yoke, `L:yokes_Fore_Aft`, and its throttle lever held still | 100% |
| PA-24, with the mask in before the aircraft loaded | `K:AXIS_ELEVATOR_SET`, and `K:AXIS_THROTTLE1_SET` and `2` | All 467 elevator events and 434 throttle events reached the probe, and A2A's own variables didn't move | 100% |

On the Baron, the throttle's input event, `ENGINE_THROTTLE_1`, fired with the lever when free and not at all while masked. On 2026-10-06 the Baron's mixture lever, bound in the sim, did the same: the probe got all 118 `K:AXIS_MIXTURE1_SET` events, its input event fired 0 times, and the lever stayed put. So a masked key event never reaches an input event that binds it.

## The event depends on the aircraft

The same hardware throttle, with the same binding, fired `K:AXIS_THROTTLE1_SET` in the Baron and the PA-24 and `K:THROTTLE1_AXIS_SET_EX1` in the 777. Why isn't known. A mask has to name the event the aircraft actually gets, so a program that masks has to listen first, or mask both.

## What the sim does to an axis first

The sim applies the pilot's dead zone before it fires the event. With a dead zone of about 50% set on the pitch axis in the sim's settings, and the yoke held at about a quarter of its travel and wiggled, a listener at the top priority heard no `K:AXIS_ELEVATOR_SET` in 5 seconds, and the 777's yoke didn't move. Every earlier window with the yoke moving had heard 83 or more.

So a masked event carries the value after the dead zone, and a program that masks keeps the pilot's own dead zone without rebuilding it. Whether the sim's sensitivity curve is applied at the same stage hasn't been measured.

## What isn't known

- Whether SimConnect's mask holds back the rudder, the trim, the flaps, and other controls besides the yoke, throttle, and mixture. In the Baron's first run, nobody touched the trim, yet `A:ELEVATOR TRIM PCT` moved from 14.7% to 19.6% with none of the four trim key events the probe listened for, so something in the aircraft or the sim moved it; that run says nothing about trim input.
- Whether other tools that bind hardware, such as FSUIPC or Axis and Ohs, go around key events as SPAD.neXt does.
- Aircraft beyond these three.

## Where to check

In `experiments/areas/flight-controls/results/`, each a `.txt`:

- the Baron: `p01-mask-2026-10-01-20-39-35`, and `p01-mask-2026-10-01-20-28-54`, its first, interrupted run, for the trim;
- the PA-24: `p01-mask-2026-10-01-20-55-38`, with the mask in first;
- the 777: `p01-mask-2026-10-01-20-59-42`;
- the dead zone, in the 777: `p01-mask-2026-10-01-21-11-53`;
- the Baron's mixture bound in the sim: `p01-mask-2026-10-06-18-15-07`.
