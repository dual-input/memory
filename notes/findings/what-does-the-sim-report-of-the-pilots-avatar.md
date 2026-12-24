---
title: What does the sim report of the pilot's avatar?
about: [sim/avatar, sim/seats]
date: 2026-12-17
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, MSFS 2024 1.9.21.0, Cessna C152 Aerial Advertising, asobo_c172sp_g1000, bksq-aircraft-baronpro 0.1.1]
code: [src/features/avatars/core/src/sim.rs, src/features/avatars/routines/src/lib.rs, src/platform/routine-host/src/vars.rs, src/engines/sim-client/src/client.rs, experiments/areas/avatars/p01-avatar.mjs, experiments/areas/avatars/p02-figures.mjs, experiments/areas/avatars/p03-cockpit.mjs]
---

Where it stands, which way its body faces, how fast it moves, and whether it crouches, every frame. It doesn't report where the pilot looks, how the avatar's limbs move, or what it looks like. The avatar is the character the sim keeps for a pilot, who walks around as it outside the aircraft. While the pilot is seated it's still there, but its place isn't theirs.

Unless a line says otherwise, this was measured on 2026-10-02 with a parked Cessna 152, the sim's Aerial Advertising one.

## How to ask

The avatar is an object of its own, of the category `CharacterSim` and with an empty title. It takes the same position variables as an aircraft.

- **From outside the sim,** through [SimConnect](../../parts/sim/simconnect.md): the object ID `SIMCONNECT_OBJECT_ID_USER_AVATAR`. It answers whether the pilot is on foot or seated.
- **From a module inside the sim:** `FS_OBJECT_ID_USER_AVATAR`, the same number.
- **`SIMCONNECT_OBJECT_ID_USER_CURRENT`** is the avatar while the pilot is on foot, and the aircraft while they're seated.

Two ways that look right don't work. Object ID 2 is refused as unknown. And `A:PLANE LATITUDE:1` or `:2` on object 0 gives the aircraft's place, though a post by an Asobo developer, in the developer forum's thread 10684, reads as if index 2 were the avatar.

## Is the pilot on foot?

`E:IS AVATAR` on object 0 is 1 on foot and 0 when seated, and `E:IS AIRCRAFT` is the opposite. `A:CAMERA STATE` can't tell, since it was 2 both ways.

**SimConnect wants the name without its `E:`.** With the prefix it refuses the variable as `NAME_UNRECOGNIZED`. On 2026-11-05, on MSFS 2024 1.9.21.0 in the Baron 58P, Dual Input still sent the prefix, so its crew saw a pilot on foot as seated. `var_name` in `src/engines/sim-client/src/client.rs` now takes it off.

## On foot

| Variable | What it gives |
| --- | --- |
| `A:PLANE LATITUDE`, `LONGITUDE`, `ALTITUDE` | Where it stands |
| `A:PLANE HEADING DEGREES TRUE` | Which way its body faces |
| `A:GROUND VELOCITY` | Its speed: up to 3.9 kt walking, and about 5.8 kt running, with a peak of 9.7 kt |
| `A:IS CROUCH` | Whether it crouches |
| `A:SIM ON GROUND` | 1 all through |
| `A:VELOCITY BODY Z`, `A:PLANE PITCH DEGREES`, `A:PLANE BANK DEGREES`, `A:HAND ANIM STATE` | Nothing: they stay 0 |

**The heading is the body's, not the direction of travel.** Walking a circle, it was within 6° of the way the pilot went, at the median. Walking backward, it kept facing forward. When the pilot stood still and looked around, it turned with the camera, about 2° a frame.

## Seated

The object stays, and sits exactly on the pilot's [seat object](../../parts/sim/seats.md), facing as the aircraft does. It tells little about the pilot:

- **It doesn't turn with their head.** While the pilot looked around for 8 seconds, its heading held. Where they look comes from [the camera](what-does-simconnects-camera-reading-give.md).
- **It isn't where they sit.** In the C152 its place was 2.3m ahead of the pilot's eye. In the sim's Cessna 172 with the G1000 on 2026-12-05, after a walkaround, it was 1.84m ahead.

So check `E:IS AVATAR` before taking the avatar's place as the pilot's.

**In a flying aircraft its place comes late.** In the C152 at 88 to 97 kt on 2026-10-03, it read about 2.3m behind the aircraft's reference point, where it sat 0.10m ahead of it when parked. That's about 50ms of flight. [What holds an object still in a moving aircraft?](what-holds-an-object-still-in-a-moving-aircraft.md) is about that delay.

## While a flight loads

Don't trust its place until the flight has started. In the 58P on 2026-12-17, our test program still had the avatar's place from the last flight, 1.9km from the newly loaded aircraft, until the flight started. The new place came with the start. Whether the sim gave the old place all that time or gave none isn't known.

## What Dual Input reads

The core, Dual Input's main program, watches `E:IS AVATAR` on the pilot and, on the avatar, the place, the heading, and `A:IS CROUCH`. On foot it sends the crew nothing until the avatar has answered once. Its module in the sim reads the avatar's place and heading too, for the pilot's own figure. [How does a figure move on foot?](../how-it-works/how-does-a-figure-move-on-foot.md) goes on from there.

What the avatar looks like can't be asked for, but [the sim's saved profile has it](can-we-tell-what-a-pilots-own-avatar-looks-like.md).

## Where to check

In `experiments/areas/avatars/results/`:

- `p01-avatar-2026-10-02-21-05-51.txt`: the ways to ask, and walking, running, and crouching. Its first block says "seated", but the pilot was already on foot, as its `IS AVATAR` of 1 shows.
- `p02-figures-2026-10-02-21-20-34.txt`: the heading.
- `p03-cockpit-2026-10-02-21-42-04.txt`: seated. The eye it's compared with is in `p06-camera-2026-10-02-22-02-56.txt`.
- `p08-in-flight-2026-10-03-05-11-58.txt`: in flight.
- `2026-12-05-c172-figures-users-pc.txt`: seated in the C172.
- `p48-joiner-place-2026-12-17-17-48-41.txt`: a flight loading.

The refused name on 2026-11-05 left no result file.
