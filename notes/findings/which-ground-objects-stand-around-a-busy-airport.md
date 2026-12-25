---
title: Which ground objects stand around a busy airport?
about: [sim/objects, traffic]
date: 2026-11-15
evidence: measured
seen_on: [MSFS 2024 1.9.18.0, MSFS 2024 12.2.282174.999, GSX, BeyondATC, Black Square Baron 58P]
code: [src/features/traffic/core/src/host.rs]
---

Mostly those of GSX, an add-on that runs an airport's ground services, on a PC that has it: signs at the gates, tugs, and other vehicles. The sim adds a few of its own, above all the tugs that push aircraft back.

A program can ask the sim for all ground objects around the pilot, up to 200km away. That covers vehicles, but also things that never move, such as signs. It doesn't cover jetways, which the sim lists as objects of another kind, `StaticObject`: two stood within 300m of us at Sarajevo on 2026-10-02 (`experiments/areas/avatars/results/p01-avatar-2026-10-02-21-05-51.txt`). Dual Input asks because it shares one pilot's [traffic](../../parts/traffic.md) with the others, and a tug belongs to the aircraft it pushes. [Which of a sim's traffic is shared?](../decisions/which-of-a-sims-traffic-is-shared.md) says what it does with the answer.

## At London Heathrow

On 2026-10-16, a probe recorded everything within 5km for 10 minutes, while the pilot taxied and flew around the airport (EGLL):

| Whose | What | Objects | Came within 1km | Moved |
| --- | --- | --- | --- | --- |
| GSX's | Signs and walls at the gates that guide a pilot in to park, such as `FSDT_GSX_Font_BLED_VGDS_small_yellow` (594) and `FSDT_SafeDock_TS24_wall_off` (219) | 823 | 705 | None |
| The sim's | Pushback tugs, `ASO_Pushback_White` (14) and `ASO_Pushback_Blue` (13) | 27 | 23 | 7 |

- **There was nothing else:** no fuel truck, no catering truck, and no baggage cart.
- **They weren't all there at once.** The sim listed from none to 248 at a time, as the pilot moved around.
- **The 7 tugs that moved were most likely pushing AI aircraft.** Nobody has checked. The recording has both, so comparing their paths would settle it, without the sim.

## At San Francisco

On 2026-11-15, with GSX and BeyondATC running (an air traffic control app that adds traffic of its own), these stood within 1km at KSFO:

- **GSX's:** about 60 tugs, with titles starting `FSDT_Pushback_03_ASOBO_` and `FSDT_Tug_M1A_`. Most were parked at gates.
- **The sim's:** 7 to 9 `ASO_Pushback_White` tugs and one `ASO_Pushback_Blue`, with baggage carts and loaders, `ASO_Baggage_Cart01`, `ASO_Baggage_Cart02`, and `Aso_Baggage_Loader`.

On 2026-09-06, our fork of FS Copilot, another developer's shared-cockpit app, listed 11 to 18 objects at the same airport. Among them were fuel and catering trucks, the only time we've seen those.

So what stands there differs from one airport and visit to the next, and one list isn't enough to know them all.

## Whose an object is

**Nothing in the sim says which program made an object, or which aircraft it's there for.** The sim's documentation has no variable for either. What's left is the title: GSX's start with `FSDT_`, and those of the sim that we saw with `ASO_` or `Aso_`. The object's category doesn't help. GSX's vehicles, its standing [people](which-people-can-a-program-show-and-walk.md), and the sim's vehicles are all `GroundVehicle`.

GSX most likely makes its own signs and vehicles in each sim that runs it. Two pilots who both have it would then each have their own already, and see a shared one twice. To settle that, list the ground objects on two PCs with GSX at the same gate.

## The pilot's own pushback

Whether the sim's list has the tug that pushes back the pilot's own aircraft is still open. We tried on 2026-11-15, in the Black Square Baron 58P, a light twin:

- **The sim's own pushback** (the event `TOGGLE_PUSHBACK`) brought no tug.
- **GSX's pushback** did, and the sim listed its vehicles: `FSDT_Tug_660_UA`, `FSDT_Tug_Endurance_UA`, and `FSDT_Pushback_M1A_UA`.

To settle it, push an airliner back with the sim's own pushback, with GSX closed, and list the ground objects within 1km. The probe `reads.mjs`, below, does that every 10 seconds. BeyondATC can call for a pushback too, and nobody has looked at which tug that brings.

## Where to check

- **Heathrow:** `experiments/areas/traffic-atc/results/p01-ground-objects-2026-10-17-13-51-07.txt`, counted by `experiments/areas/traffic-atc/p01-ground-objects.mjs` from the recording `p10-capture-2026-10-16-13-52-24.bin.zst`, in `experiments/areas/architecture/results/`.
- **San Francisco:** `experiments/areas/traffic-atc/results/p03-sim-session-2026-11-15.txt`, under "Ground objects", from `experiments/areas/traffic-atc/p03-sim-session/reads.mjs`.
- **2026-09-06:** our FS Copilot fork's `record/traffic-atc/docs/build/log.md`, under "First visual replay; engines, pushback, ground vehicles".
- **What the documentation has on it:** `experiments/areas/traffic-atc/results/2026-10-17-sdk-and-probes.txt`.
