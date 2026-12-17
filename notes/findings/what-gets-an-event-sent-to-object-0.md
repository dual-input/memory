---
title: What gets an event sent to object 0?
about: [sim/simconnect]
date: 2026-12-17
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro, asobo_c172sp, asobo_c172sp_g1000]
code: [src/sim-package/wasm-module/src/aircraft.rs, experiments/areas/avatars/p50-freeze-on-foot.mjs, experiments/areas/avatars/p51-controls-on-foot.mjs, experiments/areas/avatars/p52-keys-on-foot.mjs]
---

Whatever the pilot is at that moment: the aircraft while they sit in it, and their avatar, the character they walk around as, while they're on foot. To reach the aircraft either way, send the event to the aircraft's own object ID.

Programs send the sim's commands, called [key events](../../parts/sim/key-events.md), through [SimConnect](../../parts/sim/simconnect.md), and say which object each is for by its number. The SDK's `SimConnect.h` gives 0 two names, `SIMCONNECT_OBJECT_ID_USER` and `SIMCONNECT_OBJECT_ID_USER_AIRCRAFT`, so it looks as if it always means the aircraft.

## What was measured

With the pilot seated, a freeze sent to object 0 held the aircraft, a [Cessna 172](../../parts/aircraft/c172.md), on 2026-12-06. The rest was measured on 2026-12-17 in the Baron 58P, with the pilot on foot.

**Freezing.** The pilot kept trying to walk while we sent the three `K:FREEZE_*_SET` events, which hold an object still, for 4.5 seconds a step:

| Sent | Walked | Aircraft frozen | Avatar frozen |
| --- | --- | --- | --- |
| Nothing | 13.85m | No | No |
| On, to object 0 | 0.00m | No | Yes |
| Off, to object 0 | 13.56m | No | No |
| On, to the aircraft's own ID | 13.60m | Yes | No |
| Off, to object 0 | 13.44m | Yes | No |
| On, then off, to the aircraft's own ID | 13.49m | No | No |

The fifth row shows the other side of it: an aircraft that's already frozen can't be released through object 0 while its pilot is on foot.

**Flight controls.** The five `K:AXIS_*_SET` events for the ailerons, elevator, rudder, and brakes moved nothing when sent to object 0. Sent to the aircraft's own ID, they moved its controls.

**Autopilot and altimeter.** `K:HEADING_BUG_SET`, `K:KOHLSMAN_SET`, and `K:AP_ALT_VAR_SET_ENGLISH` did nothing through object 0, and worked through the aircraft's own ID.

## What isn't affected

- **Reading.** `A:PLANE LATITUDE` read from object 0 was still the aircraft's.
- **Events from a page in the sim.** The same three autopilot and altimeter events reached the aircraft from the EFB's page and from a cockpit panel's.
- **Events sent as [calculator code](../../parts/sim/calculator-code.md)** from our module, which is how a profile's key events go. We tried one, for a breaker, and it worked.
- **The simulation rate.** `K:SIM_RATE_INCR` sent to object 0 still changed it.

## How to get the aircraft's own ID

Ask with `SimConnect_RequestDataOnSimObjectType` for `SIMCONNECT_SIMOBJECT_TYPE_USER_AIRCRAFT`. The answer came within a frame, and was 606208 in this flight. Each aircraft the sim loads has another, so our module asks again each time it sends a freeze.

`fsEventsTriggerKeyEvent`, the SDK's function for sending an event from inside the sim, takes no object at all. A freeze sent that way on 2026-12-05, in a Cessna 172, also held the pilot on foot and not the aircraft.

## Where to check

The reports are in `experiments/areas/avatars/results/`, named after the three scripts in this note's header. What we changed is in [A crew member on foot can walk and sees the controls move](../changes/2026-12-17-a-crew-member-on-foot-can-walk.md).
