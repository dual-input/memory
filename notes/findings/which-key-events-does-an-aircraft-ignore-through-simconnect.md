---
title: Which key events does an aircraft ignore through SimConnect?
about: [sim/key-events, sim/simconnect, aircraft/c172, aircraft/baron-58p]
date: 2026-12-17
evidence: measured
seen_on: ["MSFS 2024, version not recorded", bksq-aircraft-baronpro 0.1.1]
code: [experiments/areas/profiles/p07-cover-set.mjs, experiments/areas/profiles/p08-baron-index-keys.mjs]
---

We know of two for certain, one in the Cessna 172 and one in the PMDG 777.

- **`K:COVER_SET`**, which puts the Cessna 172's covers on and takes them off. Sent through [SimConnect](../../parts/sim/simconnect.md), the sim's interface for outside programs, it did nothing. Sent with the same values from inside the sim, it moved the cover.
- **`K:AXIS_ELEVATOR_SET`**, which moves the yoke forward and back. The PMDG 777 ignored it from one of SimConnect's two calls for sending an event, and took it from the other.

A [key event](../../parts/sim/key-events.md) is one of the sim's built-in commands. Two other airliners also ignored or undid some, but we haven't tried those from inside the sim, so SimConnect may not be the reason.

## The Cessna 172's covers

Measured on 2026-11-27 in the C172SP Classic on MSFS 2024:

| Cover | Sent through SimConnect | Sent from inside the sim |
| --- | --- | --- |
| Pitot cover (2), on and off | Didn't move | Moved both ways |
| Static port cover (3), off | Didn't move | Moved, through the cover's own preset |

A listener heard the event with the same values by either route, so SimConnect didn't lose or change them. Why the cover acts on only one of them is unknown.

"From inside the sim" means as [calculator code](../../parts/sim/calculator-code.md), the sim's own scripting language, which is also how the cover's own click sends the event. There it's written `1 2 (>K:2:COVER_SET)`, where `2:` counts the values. SimConnect refuses a name with that count in it, as `NAME_UNRECOGNIZED`.

## The PMDG 777's yoke

SimConnect has an older call for sending an event, which carries one value, and a newer one, `SimConnect_TransmitClientEvent_EX1`, which carries up to five. On 2026-10-01, a test blocked the pilot's own yoke input and sent it back at half strength, ahead of the aircraft's own listener:

| Sent by | The 777's own yoke |
| --- | --- |
| The newer call | Didn't move |
| The older call | Moved, at half strength |

Dual Input doesn't use the newer call today. `K:COVER_SET` needs two values, so the older one can't carry it.

## Events that failed in other aircraft

All were sent through SimConnect's newer call on 2026-10-05:

| Aircraft | Event | What happened |
| --- | --- | --- |
| Synaptic A220 | `K:HEADING_BUG_SET`, `K:HEADING_BUG_INC`, `K:AP_SPD_VAR_SET` | Nothing |
| Synaptic A220 | `K:AP_VS_VAR_SET_ENGLISH` | The value changed, then was back at 0 within 2 frames |
| iniBuilds A350 | `K:HEADING_BUG_SET` | The heading changed, then went back within 4 frames |
| iniBuilds A350 | `K:HEADING_BUG_INC` | Nothing |

The A350 does this because it [copies its own dial over the sim's heading](what-sets-the-a350s-heading.md). For the A220, see [which autopilot events it takes](which-autopilot-events-does-the-a220-take.md).

## Events that worked through SimConnect

- **Baron 58P:** 7 breakers and 7 circuit switches moved every time, by both routes (2026-11-27). The breakers' events carry two values, as `K:COVER_SET` does, so two values aren't the problem in themselves. The avionics relay's breaker moves for `K:ELECTRICAL_BUS_TO_BUS_CONNECTION_TOGGLE` with 3 and 5, as the test profile writes it. FS Copilot's profile writes `K:ELECTRICAL_BUS_TO_CIRCUIT_CONNECTION_TOGGLE` with the same two values, which left the breaker where it was by both routes: that's the wrong event, not one the aircraft ignores.
- **`K:HEADING_BUG_SET`** worked in the Baron, PA-24, Fenix A320, and PMDG 777.
- **`K:KOHLSMAN_SET`**, the altimeter setting, worked in those four and in the A220 and A350.

## What it shows

Whether an event works through SimConnect depends on the aircraft, and can depend on the call that sends it. Hearing the event isn't proof that the aircraft acted on it. Calculator code worked wherever SimConnect did in the Baron, and also in the Cessna. So since 2026-11-27, every key event in a profile, the file that lists an aircraft's controls, [goes as calculator code](../decisions/why-do-events-and-presets-go-as-calculator-code.md).

## What isn't known

- Whether the Cessna ignores other events through SimConnect.
- Whether the A220's and A350's events would work as calculator code, or through SimConnect's older call.
- Whether the 777 ignores other events from the newer call. It took `K:HEADING_BUG_SET` and `K:KOHLSMAN_SET` that way.

## Where to check

The tests are `p07-cover-set.mjs` and `p08-baron-index-keys.mjs` in `experiments/areas/profiles/`, with reports of the same names in `results/` there. The 777's yoke is in `experiments/areas/flight-controls/results/`, in `p01-mask-2026-10-01-20-59-42.txt` for the newer call and `p01-mask-2026-10-01-21-07-52.txt` for the older. The other airliners' reports are in `experiments/areas/sync/results/`, named `p01-guided-load-*`, `p02-stepped-writes-*`, and `p04-a350-heading-*`.

## History

- 2026-12-17: It said `K:COVER_SET` was the only one. The PMDG 777 ignored `K:AXIS_ELEVATOR_SET` from the newer of SimConnect's two calls in a test on 2026-10-01, which the record had under the flight controls.
