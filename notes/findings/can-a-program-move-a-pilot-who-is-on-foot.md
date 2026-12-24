---
title: Can a program move a pilot who is on foot?
about: [sim/avatar, sim/freezing]
date: 2026-12-17
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1, asobo_c172sp_g1000]
code: [src/features/flight-model/routines/src/follow.rs, experiments/areas/avatars/p44-move-avatar.mjs, experiments/areas/avatars/p48-joiner-place.mjs, experiments/areas/avatars/p49-joiner-held.mjs]
---

Yes, to another spot: write the latitude and longitude of their avatar, the character they walk around as, and they stand there and can walk on. A program can also hold them still, but the one way we tried to turn them did nothing.

All of it was measured in the Baron 58P on a level apron in San Francisco, unless a line says otherwise.

## Moving them

- **From outside the sim,** on 2026-12-06. We wrote `A:PLANE LATITUDE` and `A:PLANE LONGITUDE` on the avatar's object, `SIMCONNECT_OBJECT_ID_USER_AVATAR`, with `SimConnect_SetDataOnSimObject`. In both runs the avatar had moved the 4.00m we asked for by our first look, about 0.2 seconds later. It stayed there at the same altitude, and the pilot walked on from it.
- **From a module inside the sim,** on 2026-12-17. Dual Input's module wrote the same two variables with `fsVarsAVarSet`. The avatar moved 7.04m in the same frame as the aircraft, and stayed.

## Turning them

Writing `A:PLANE HEADING DEGREES TRUE` on the avatar turned it by 0.1° at most, and the sim reported no error. So a pilot who is moved keeps facing the way they faced.

## Holding them

The three events that [freeze](../../parts/sim/freezing.md) an aircraft, `K:FREEZE_LATITUDE_LONGITUDE_SET`, `K:FREEZE_ALTITUDE_SET`, and `K:FREEZE_ATTITUDE_SET`, hold a pilot on foot when they reach the avatar. In the 58P on 2026-12-17, a pilot who kept trying to walk moved 0.00m with the three on, and walked again once they were off.

It's easy to do this by accident. While a pilot is on foot, a freeze meant for the aircraft goes to them if it's sent to object 0, or from a module with `fsEventsTriggerKeyEvent`. [What gets an event sent to object 0?](what-gets-an-event-sent-to-object-0.md) has the measurements, and the way to reach the aircraft instead.

It happened to Dual Input on 2026-12-05, in the sim's Cessna 172 with the G1000, flown by two pilots on two PCs. On one PC, the freeze held the avatar through two flights, for 341 and 124 seconds, and the avatar turned 30ms after the second one's freeze was lifted. On the other, the aircraft moved 18m to its place in the session, and the pilot's avatar was left standing beside where its door had been.

## What Dual Input does with it

- **It moves the avatar once,** as a pilot enters a flight. Their aircraft is turned to match the pilot flying's, which could swing a wing onto a pilot on foot. So `Follow`, the routine that places the aircraft, moves the avatar along with it, whether the pilot is on foot or seated. It does the same when a recorded flight starts to play back. [Where does a joiner's aircraft go as they enter the flight?](../how-it-works/where-does-a-joiners-aircraft-go-as-they-enter-the-flight.md) says when, and how far at most.
- **It never holds them.** Since 2026-12-17 its freeze goes to the aircraft's own object ID, so [a crew member on foot can walk](../changes/2026-12-17-a-crew-member-on-foot-can-walk.md).

## Not known

- **Altitude.** We never wrote it. A pilot moved to higher or lower ground might end up under it or above it.
- **Longer moves.** The longest we measured was 7m.
- **A seated pilot.** Whether moving their avatar, as `Follow` does, changes anything for them.

## Where to check

In `experiments/areas/avatars/results/`:

- `p44-move-avatar-2026-12-06-17-45-50.txt` and `p44-move-avatar-2026-12-06-17-46-23.txt`: moving and turning from outside.
- `p48-joiner-place-2026-12-17-17-48-41.txt`: the move from inside.
- `p49-joiner-held-2026-12-17-17-51-29.txt`: holding. Its first two steps, `follow` and `no core`, were taken in the sim's menu, and say nothing.
- `p50-freeze-on-foot-2026-12-17-17-55-50.txt`: which object the freeze reaches.
- `2026-12-05-c172-figures-users-pc.txt` and `2026-12-05-c172-figures-crew-members-pc.txt`: the Cessna 172's session, on its two PCs.
