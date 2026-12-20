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

That was seen on 2026-12-20, on MSFS 2024 in the Baron 58P at about 160 kt, with [one of the sim's own people](../findings/can-our-figures-be-made-of-the-sims-own-people.md#in-flight) held by the module of October's tests. Today's figures are placed the same way, so they should do the same, though nobody has looked at one with the frame rate free since.

## Why

What a module writes about an object shows a frame later than the aircraft does. So [`Figure` aims a frame ahead](../how-it-works/how-does-each-pc-draw-the-figures.md#what-figure-does-each-frame), by what the aircraft moved in the last frame. That's right only when the next frame takes as long as the last, which a lock sees to. At 160 kt, a millisecond more or less is 8cm.

We judged this way good enough in October. Those tests most likely ran with the lock on: the module wrote 301 frames in 10 seconds in one of them (`record/areas/avatars/log.md`, entries of 2026-10-03).

A PC that follows the pilot flying shouldn't have this, since there our module places the aircraft too, and both show in the same frame. A figure sat still on one at 90 m/s to 130 m/s ([how a following PC draws the aircraft](../how-it-works/how-does-a-following-pc-draw-the-aircraft.md)).

## What doesn't fix it

- **Moving the figure's body by the error,** once the module can see it. That shows a frame late as well, and the shake grew.
- **Aiming with the average of the last few frames,** which would take off about 15%, worked out from 619 recorded frames.
- **Asking the sim to attach the figure to the aircraft while it runs.** SimConnect has no call for it. Developers asked for one in June 2021, and the answer that December was that [it wasn't on the roadmap](https://devsupport.flightsimulator.com/t/attach-simobjects-api/3102), with no reason given. That was for MSFS 2020, and we found no newer answer.

## What might

**Letting the sim carry the figure by its speed.** The aircraft's speed is known well enough, and what isn't is how long the next frame takes. So instead of guessing where the aircraft will be, our module would put the figure where the aircraft is now and give it the aircraft's velocity, and the sim would move both by the same frame, however long. Today's figures can't do that, since we [freeze](../../parts/sim/freezing.md) them, which stops the sim from moving them, and they're of a kind that may not move at all.

The sim does carry some objects this way. In our FS Copilot work it moved traffic aircraft by the velocities written to them, between samples half a second apart (FS Copilot fork, `record/traffic-atc/docs/build/log.md`, 2026-09-06). That fought the sim's own ground physics, so it was dropped there, but a figure placed again every frame would leave it only one frame to go wrong in. A developer wrote that only aircraft and ground vehicles react to a velocity. Nobody has tried it with a figure, or looked for a kind of object that moves this way without counting as traffic.

It would keep seats anywhere we like, and needs nothing from the aircraft's files.

**Attaching the figure through the aircraft's own files,** as GSX does with its passengers, which held still in a flying Fenix A320 in October. The sim then draws it as part of the aircraft. Open before that could be more than an idea:

- Whether a package of ours can do it for an aircraft it doesn't own without changing that aircraft's files. The SDK [describes attachments](https://docs.flightsimulator.com/msfs2024/retail/content-configuration/modular-simobjects/modular-simobject-merging/) only within one project, and says nothing of two packages either way.
- What to do for an aircraft that isn't modular, since `attached_objects.cfg` is only for those that are.
- Whether somebody can still join, or change their looks, in the middle of a flight, since the sim puts an aircraft and its attachments together as the flight starts.

**The sim's own copilot.** The `[PILOT]` section of [an aircraft's `aircraft.cfg`](https://docs.flightsimulator.com/msfs2024/retail/content-configuration/cfg-files/aircraft.cfg/) can have the sim seat a copilot at a node of the cockpit, and the sim's save holds [that copilot's looks](../findings/can-we-tell-what-a-pilots-own-avatar-looks-like.md). Nobody has looked into whether that copilot sits still in flight, or whether we could choose who it is or move its arms.
