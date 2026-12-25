---
title: Does masking hold back a lever SPAD.neXt drives?
about: [sim/simconnect/masking, aircraft/baron-58p]
date: 2026-10-06
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1]
code: [experiments/areas/flight-controls/p01-mask.mjs]
---

No. SPAD.neXt, a tool many pilots use to bind their hardware, moved the Black Square [Baron 58P](../../parts/aircraft/baron-58p.md)'s mixture lever by setting the aircraft's input event, its own name for the lever, directly. It sent no key event, so a SimConnect [mask](../../parts/sim/simconnect/masking.md) had nothing to catch. With the lever bound in both SPAD.neXt and the sim's own settings, SPAD.neXt's path still got through.

A lever bound only in the sim was held back, as the yoke and throttle are in [whether a program can keep the pilot's own controls out of the sim](can-a-program-keep-the-pilots-own-controls-out-of-the-sim.md).

## What reached the mixture

On 2026-10-06, in the 58P with its engines off, a probe masked the mixture's key events at 10,000,000. The 58P takes its mixture through its own input event, `BKSQ_TurbochargedMixtureController_1`, which moves its own variable, `L:BKSQ_MixtureLeverPosition_1` ([what sets the 58P's mixture](what-sets-the-58ps-mixture.md)). Three runs used the same hardware lever and differed only in where it was bound:

| Bound in | What reached the 58P, in 5 seconds | With the mask |
| --- | --- | --- |
| The sim, as "MIXTURE 1/2 AXIS (-100 to 100%)" | `K:AXIS_MIXTURE1_SET`, 73 times from −16,384 to 16,384, and the input event after it | The probe got all 118 events. The input event fired 0 times, and the lever moved 0% of its free range. Cleared, it moved 90% again |
| SPAD.neXt | The input event alone, 82 times, and none of the 24 mixture key events the probe listened for | Nothing to mask. The lever moved its full range |
| Both | `K:AXIS_MIXTURE1_SET` 122 times, and the input event | The probe got 104 of 105 events, yet the input event fired 106 times and the lever moved its full range |

We expected the sim's binding to be held back: the 58P's input event takes every `MIXTURE*` key event and axis, `AXIS_MIXTURE1_SET` among them, in `BaronProfessional_Templates.xml`. SimConnect refused three of those, `MIXTURE_AXIS_SET_EX1`, `MIXTURE1_AXIS_SET_EX1`, and `MIXTURE2_AXIS_SET_EX1`, as `NAME_UNRECOGNIZED`, so they can't be masked either.

## What it means

Any plan that holds the pilot's controls back by masking covers only controls bound in the sim. That's true of both ideas masking was tested for: [picking up the levers as control passes](../items/pick-up-the-levers-as-control-passes.md), which isn't built, and [mixing both pilots' flight controls](../items/mix-both-pilots-flight-controls.md), which we dropped. For a pilot whose levers go through SPAD.neXt, Dual Input would need another way, such as noticing a lever that moves with no key event and telling the pilot.

## What isn't known

- Whether SPAD.neXt drives a yoke or a throttle the same way. Only the mixture was tried.
- Whether FSUIPC, Axis and Ohs, or MobiFlight set input events as SPAD.neXt does.
- What a lever SPAD.neXt drives does in an aircraft whose lever has no input event of its own.

## Where to check

In `experiments/areas/flight-controls/results/`, each a `.txt`: `p01-mask-2026-10-06-18-15-07` for the sim's binding, `p01-mask-2026-10-06-18-12-56` for SPAD.neXt, and `p01-mask-2026-10-06-18-07-02` for both.
