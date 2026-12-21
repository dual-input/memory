---
title: The figures shake in flight unless the frame rate is locked
about: [figures]
date: 2026-12-20
type: bug
status: new
project: better-figures
needs: [sim]
code: [src/features/avatars/routines/src/lib.rs]
---

On the PC of the pilot flying, a figure in the cockpit shakes forward and back by centimeters, more the faster the aircraft goes. With the sim locked to 30 frames a second it sits still, but for a dropped frame now and then. With the frame rate free, our test pilot called it unusable.

That was seen on 2026-12-20, on MSFS 2024 in the Baron 58P at about 160 kt, with [one of the sim's own people](../findings/can-our-figures-be-made-of-the-sims-own-people.md#in-flight) held by the module of October's tests. At about 80 frames a second and 150 kt over the ground, the module read them 48mm from the seat in the middle, and 167mm in one frame of 20. Today's figures are placed the same way, so they should do the same, though nobody has looked at one with the frame rate free since.

## Why

What a module writes about an object shows a frame later than the aircraft does. So [`Figure` aims a frame ahead](../how-it-works/how-does-each-pc-draw-the-figures.md#what-figure-does-each-frame), by what the aircraft moved in the last frame. That's right only when the next frame takes as long as the last, which a lock sees to. At 160 kt, a millisecond more or less is 8cm.

We judged this way good enough in October. Those tests most likely ran with the lock on: the module wrote 301 frames in 10 seconds in one of them (`record/areas/avatars/log.md`, entries of 2026-10-03).

A PC that follows the pilot flying shouldn't have this, since there our module places the aircraft too, and both show in the same frame. A figure sat still on one at 90 m/s to 130 m/s ([how a following PC draws the aircraft](../how-it-works/how-does-a-following-pc-draw-the-aircraft.md)).

## What doesn't fix it

- **Moving the figure's body by the error,** once the module can see it. That shows a frame late as well, and the shake grew.
- **Aiming with the average of the last few frames,** which would take off about 15%, worked out from 619 recorded frames.
- **Asking the sim to attach the figure to the aircraft while it runs.** SimConnect has no call for it. Developers asked for one in June 2021, and the answer that December was that [it wasn't on the roadmap](https://devsupport.flightsimulator.com/t/attach-simobjects-api/3102), with no reason given. That was for MSFS 2020, and we found no newer answer.
- **Letting the sim carry a figure of today's kind by the aircraft's velocity.** [The sim moved none of 13 kinds of object by a velocity](../findings/does-the-sim-move-an-object-by-the-velocity-written-to-it.md#as-other-kinds-of-object), so the figure sat a whole frame's travel behind the seat, about 1m.
- **Making the figure an aircraft, carried by the velocity in the aircraft's own frame.** Every frame, the module put it where the seat is now and gave it the aircraft's `VELOCITY BODY`, and the sim moved it by the next frame's length, as it moved the aircraft. In the Baron with the frame rate free, [it sat within 1mm of the seat](../findings/does-the-sim-move-an-object-by-the-velocity-written-to-it.md#as-an-aircraft), level and in a 30° bank. But [it counts as traffic](../findings/does-the-sim-move-an-object-by-the-velocity-written-to-it.md#as-traffic), and in its seat it set off a traffic alert on the Baron's Garmin, with its transponder off as well. A figure that shows on TCAS can't be used (user, 2026-12-20).
- **Taking the parachute's drag away.** [No setting we tried changed it, and turning the parachute against its velocity didn't help](../findings/does-the-sim-move-an-object-by-the-velocity-written-to-it.md#as-a-parachute), and six more kinds of object didn't follow the velocity at all (2026-12-21).
- **Making the figure a hot air balloon or an airship.** [Each sat as still as the aircraft figure](../findings/does-the-sim-move-an-object-by-the-velocity-written-to-it.md#as-a-hot-air-balloon-or-an-airship), and the Baron's GTN showed neither, but the sim's own traffic list has both, and the Cessna 172 G1000's traffic map showed them (2026-12-21).
- **Giving the aircraft figure the category of a kind the traffic list leaves out,** such as `Parachute`. [The category decides how the sim simulates it](../findings/does-the-sim-move-an-object-by-the-velocity-written-to-it.md#as-an-aircraft), so it came out as a parachute, drag and all, or as nothing that moved (2026-12-21). What decides who's in the traffic list is unverified.
- **Keeping an aircraft, balloon, or airship figure off the sim's traffic list.** Nothing we tried did it: not `isAirTraffic = 0`, not the transponder off, and not another category. On 2026-12-21 we stopped looking for a way, and for a way to take the parachute's drag away (user).

## Closest so far

**A figure that's a parachute, carried by the velocity in its own frame, with the module making up for its drag.** It isn't traffic, and [it sits within a millimeter or two of the seat](../findings/does-the-sim-move-an-object-by-the-velocity-written-to-it.md#as-a-parachute), level and in a bank, and needs nothing from the aircraft's files. But its own drag, which nothing we can set changes, leaves a shiver of about a millimeter from frame to frame, which our test pilot could see beside an aircraft figure that sat still. They called it the best so far, possibly good enough for now, with more to look into (2026-12-20). Clicking with it parked worked, and the reaching hand hides a millimeter of shiver. Flown by our test pilot, it showed small steps forward and back, and a bigger jump now and then when a frame ran long, after which the correction overshoots for two frames. They found it acceptable for now: if nothing can take the drag away, it would pass as turbulence (2026-12-21). It's the fallback while [a visual effect](#what-might) is tried (user, 2026-12-21). A correction that also allows for each frame's length would take the biggest jumps from about 17mm to 7mm, worked out from the recorded frames, but double the ordinary shiver, since [frame length explains only part of it](../findings/does-the-sim-move-an-object-by-the-velocity-written-to-it.md#as-a-parachute). Untried: taxiing, and several at once.

**A second shake, parked: the aircraft's engines.** With the Baron's engines idling, any figure shivers side to side against its cockpit, today's frozen ones too, and with the engines off it stops ([how we know](../findings/does-the-sim-move-an-object-by-the-velocity-written-to-it.md#as-a-parachute)). The runway seen through the windshield shakes against the cockpit the same way, so it's the aircraft as drawn that shakes, and our figure isn't part of it. Our test pilot thought that might be fine, since the aircraft is shaking then anyway (2026-12-21). Open: whether other aircraft do the same.

## What might

**A visual effect the sim carries on the aircraft,** which is next (user, 2026-12-21). In MSFS 2024 a module can attach an effect to a node of the pilot's own aircraft at an offset, with `fsVfxSpawnOnSimObject`, and move it against that node with `fsVfxSetOffset` and `fsVfxSetRotation` ([VFX API](https://docs.flightsimulator.com/msfs2024/retail/programming-apis/wasm/vfx-api/vfx-api/)). An effect's `StaticMesh` block draws a mesh ([StaticMesh](https://docs.flightsimulator.com/msfs2024/retail/devmode/editors/vfx-editor/nodes/staticmesh/index.md)). So a figure could be drawn as rigid parts, a head, a forearm, a hand, that the sim carries with the cockpit, from a package and module of ours, with nothing changed in the aircraft's files, and spawned at any time in a flight. Open, and only the sim can tell:

- Whether the parts move with the cockpit in the same frame, as the aircraft's own effects seem to.
- How a mesh in an effect is lit, since the docs say nothing of materials beyond an effect's own.
- Whether the mesh can be one of ours: the docs name a scenery object's mesh, and no file format.
- How a figure of rigid parts looks, since a static mesh can't bend at the elbow, and how many parts a crew of figures can have.

**Attaching the figure through the aircraft's own files,** as GSX does with its passengers, which held still in a flying Fenix A320 in October. The sim then draws it as part of the aircraft. Open before that could be more than an idea:

- Whether a package of ours can do it for an aircraft it doesn't own without changing that aircraft's files. The SDK [describes attachments](https://docs.flightsimulator.com/msfs2024/retail/content-configuration/modular-simobjects/modular-simobject-merging/) only within one project, and says nothing of two packages either way.
- What to do for an aircraft that isn't modular, since `attached_objects.cfg` is only for those that are.
- Whether somebody can still join, or change their looks, in the middle of a flight, since the sim puts an aircraft and its attachments together as the flight starts.

**The sim's own copilot.** The `[PILOT]` section of [an aircraft's `aircraft.cfg`](https://docs.flightsimulator.com/msfs2024/retail/content-configuration/cfg-files/aircraft.cfg/) can have the sim seat a copilot at a node of the cockpit, and the sim's save holds [that copilot's looks](../findings/can-we-tell-what-a-pilots-own-avatar-looks-like.md). Nobody has looked into whether that copilot sits still in flight, or whether we could choose who it is or move its arms.
