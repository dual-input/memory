---
title: Why does our module write the following aircraft?
about: [flight-model]
date: 2026-10-23
rests_on: []
code: [src/platform/sim-service/src/module.rs, src/platform/routine-host/src/lib.rs, src/platform/routine-host/src/freeze.rs]
---

Because writes made from inside the sim's frame keep up with a moving aircraft, where writes sent from outside the sim stuttered, and because the module runs inside the sim, so it's still there to let the aircraft go if the rest of Dual Input stops.

On every PC but the pilot flying's, Dual Input [freezes](../../parts/sim/freezing.md) the aircraft so the sim doesn't fly it, and writes where the pilot flying's aircraft is, along with its speeds, every frame. It also holds every pilot's aircraft frozen in preflight, while the crew gets ready. The module, the part of Dual Input that runs inside the sim, does both, through its routines `Follow` and preflight's `Hold`. The core, Dual Input's main program, only tells it what to do.

We decided this on 2026-10-07, and on 2026-10-15 changed how the module learns when to stop.

## What it was chosen over

**The core writing the following aircraft from outside the sim, through SimConnect,** the sim's interface for outside programs. Written that way each frame, a parked Baron 58P held the position and speeds we gave it. But an object written from outside in a moving cockpit stuttered, and nothing we tried steadied it, while one written from inside the sim's frame by a module kept up with a flying aircraft (both measured on 2026-10-03). Nobody has flown a following aircraft written from outside, and we won't, since nothing would be gained.

It had a second problem. If the core stopped while the aircraft was frozen, something that outlives the core would have to reach the aircraft and let it go, and nothing of ours outside the sim could.

**The module, as FS Copilot's does.** FS Copilot, another shared-cockpit add-on whose code we read and have flown with, freezes the aircraft from its own module, writes it from samples 400ms in the past, and lets it go after 1 second with no word from its app. That's what we chose, with two differences: we write every speed a frozen aircraft goes on computing, including the sideways body speed and the rotation speeds FS Copilot leaves out, and we only let go of a freeze we set ourselves. FS Copilot's module sends the release whoever froze the aircraft, and then keeps writing poses into the aircraft it let go.

## How it turned out

Written from our module, a following 58P stayed within 0.7m of the flying aircraft's path, 400ms behind, at 130 m/s, and banked and pitched with it (measured on 2026-11-11). The routines `Lead` and `Follow` are in `src/features/flight-model/routines`.

## What lets the aircraft go today

The module undoes one thing, the freeze. Everything else a routine wants, it asks for again every frame, so there's nothing else to clear. A routine runs only while the core writes its slot, a piece of shared memory the sim keeps, and the core writes it again every 200ms while the routine should run. The module keeps the aircraft frozen while any routine asks for it, and in the first frame none does, it turns off the freeze flags it turned on, and no others.

So the freeze lifts when:

- **The core ends the routine,** as preflight ends, when this pilot takes control, or when they leave the flight. The module sends the release to the aircraft's own object ID, which since 2026-12-17 [also works with the pilot on foot](../changes/2026-12-17-a-crew-member-on-foot-can-walk.md).
- **The core goes quiet for 1 second,** because it crashed or quit. The module drops the routine and lets the aircraft go. The module never learns the session's state, only whether its slot is being written.
- **The module is unloaded** by the sim. It lets go as it unloads, so a module that starts again in the same run of the sim doesn't find the flags on and take them for someone else's.
- **The module itself stops**, which only the core can notice. The module writes a counter every second, and when it hasn't moved for 3 seconds in a flight that isn't loading or paused, with a routine running, the core takes the module as stopped and tells the pilot. It lifts the freeze itself only when the last routine that freezes ends, as preflight ends, the pilot takes control, or they leave, rather than at once, which would hand the pilot an aircraft flying by itself unasked. The core sends that release to object 0, so [it misses the aircraft when the pilot is on foot](../items/a-stopped-module-leaves-the-aircraft-frozen-on-foot.md).

## What it costs

- **A flight load can let a routine lapse.** Round trips through the module reached 2.8 seconds during one (measured on 2026-10-09), past the 1-second limit, so the module can drop a routine and let the aircraft go. The next write starts it again. In practice this costs nothing, since a load replaces the aircraft anyway.
- **The module can't let go once it's stopped.** If its code hits an error, the sim stops running it, which is why the core watches its counter. A panic in Rust code would do that, so the commonest causes of one fail the checks `tools/check.ts` runs on the module's code.
- **A frozen aircraft isn't still inside.** The sim goes on computing much of what it would in flight, so its own autopilot can wind up while it follows, as [the 58P's did](../findings/what-happens-to-the-58ps-autopilot-while-it-follows.md).

## In the code

`Host` in `src/platform/routine-host/src/lib.rs` drops a routine 1 second after its slot's last write, and `Freeze` in `freeze.rs` turns the flags on and off. `ModuleWatch` and `check_stall` in `src/platform/sim-service/src/module.rs` decide when the module has stopped, and `unfreeze` there is the core's own release.

## History

- 2026-10-23: When the core found the module stopped, it was to let the aircraft go at once. We changed it to wait until the last routine that freezes ends, so the pilot isn't handed an aircraft flying by itself.
- 2026-10-15: The module heard from the core through one control slot, written every 200ms, that carried the session's state, and it acted on that state. After 1 second of silence it let the aircraft go and cleared every variable of ours that held something back. We gave each routine a slot of its own instead, so that features stay apart and nothing in the module needs to know the session.
