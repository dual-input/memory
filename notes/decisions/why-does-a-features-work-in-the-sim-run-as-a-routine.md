---
title: Why does a feature's work in the sim run as a routine?
about: [architecture/in-the-sim]
date: 2026-10-15
rests_on: [how-fast-does-a-value-cross-between-a-module-and-a-program, can-a-file-of-ours-that-fails-to-load-break-a-cockpit-panel]
code: [src/platform/routine-host/, src/sim-package/routines/, src/platform/sim-service/src/module.rs, src/platform/panel-bridge/src/bridge.ts]
---

So that each feature's work inside the sim starts, stops, and can be deleted without touching another's, and ends by itself if the rest of Dual Input goes quiet. A feature is one piece of Dual Input, such as the one that draws the other pilots. Some of its work has to run inside the sim, in our module, the one WebAssembly file of ours that the sim runs once a frame. Each such piece of work is a routine: `Follow`, for instance, moves a following aircraft.

A routine has a block of shared memory of its own, its slot, which the core writes. The core is Dual Input's main program, outside the sim. The routine runs for as long as the core keeps writing. We decided this on 2026-10-15. [How does our module run a feature's routine?](../how-it-works/how-does-our-module-run-a-features-routine.md) has how it works.

## Why each has a slot of its own

- **A feature can be deleted whole.** That's a rule for all of Dual Input's code. Its routine goes with its folder, and its line in the module's list. No other routine reads its slot or knows it was there.
- **The module doesn't need to know about the session.** It never hears whether it's preflight or who's flying. The features in the core know that, and start or end their routines by it.
- **Nothing gets overwritten.** When we decided, we didn't know whether two writes to one slot within the same frame both arrive ([what we know now](../how-it-works/how-does-our-module-run-a-features-routine.md#what-isnt-known)). With a slot each, one feature's write can't replace another's.

## Why it ends by itself

On every PC but the pilot flying's, the module holds the aircraft [frozen](../../parts/sim/freezing.md), so the sim doesn't fly it. If the core crashes, the aircraft has to be let go, and only our code inside the sim is left to do it. So silence has to mean stop. The core writes each running routine's slot again every 200ms, and a routine whose slot goes a second without a write is dropped.

Both numbers are from FS Copilot, another shared-cockpit add-on, whose module we'd flown with. Its app writes every 200ms, and its module lets the aircraft go after a second.

That also makes cleaning up small. A routine asks in every frame for what it wants, so once it's gone, nothing it asked for goes on. Only the freeze outlasts the frame, and the module undoes that itself, if it was the one that set it.

## What it was chosen over

**One slot with the session's state,** which was our own decision from a week before. The core wrote it every 200ms, and the module acted on it: hold the aircraft in preflight, follow in flight, and undo everything when the session ended. Every routine would have had to know the session's phases, and a change to them would have reached them all. That tied together features that have to come apart.

**General tools in the module, driven from the core,** such as "write these variables each frame". Then the module would hold no feature's code at all. But a following aircraft has to be smoothed between samples in every frame, inside the sim, and that's the flight model's own work. As a general tool it would belong to the platform, the services every feature shares, and stay behind when the feature was deleted.

**One slot for every kind of message,** turned down on 2026-10-08 because two writes in one frame might lose one.

**Telling whether the other side is alive from what a slot holds,** turned down the same day. A slot keeps its last value after whoever wrote it is gone. Only something that keeps changing shows life, which is why the module also [counts the seconds in a slot of its own](../how-it-works/what-happens-when-our-module-stops.md#how-the-core-knows).

## Why a routine never calls the sim

It asks the module for what it wants, and only the module's outer layer calls the sim. So the same routines run as ordinary Windows code on the bench, where our programs are tested with a stand-in for the sim.

## The same reasoning in the cockpit panels

A feature can also have code in the cockpit's panels, the pages the sim draws a cockpit's screens in. There it's a panel module, which the panel bridge, our script in every panel, loads and stops ([how](../how-it-works/how-does-our-vcockpit-js-load-the-panel-bridge.md#panel-modules)).

- **A file for each,** because a syntax error takes out the whole file it's in. That way it takes out one feature's code. It goes with the feature when that's deleted, too.
- **It ends when the core goes quiet.** Once the panel's connection to the core closes, the bridge stops every panel module and drops every lock.
- **The bridge owns only what can block the pilot's input.** Today that's the locks over a display. A listener that a panel module forgets to remove reads clicks and blocks none, so the module cleans those up itself. A lock left behind would keep the pilot from their own cockpit, so the bridge drops it when its panel module stops, and an invisible one lapses 2 seconds after it was last renewed.

No panel module replaces any of the sim's own functions. In a test with FS Copilot's code, a replacement that was left behind took every click on an A350's display. If one is ever needed, the bridge is to install it, hold back one call at a time and clear that whatever happens, and take the replacement out once nothing has used it for 120 seconds. `DUALINPUT_BRIDGE_UNLOCK`, [the way out](../how-it-works/how-does-our-vcockpit-js-load-the-panel-bridge.md#the-way-out), has to put the sim's own function back too. The same goes for listeners on the sim's CommBus, its message bus between pages: from the sim's code, one of ours that failed there would keep the aircraft's own from hearing the message.

## What it costs

- **The core writes all the time.** Each running routine's slot is written five times a second, even when nothing changes.
- **A flight load can outlast the second.** A value took [up to 2.8 seconds](../findings/how-fast-does-a-value-cross-between-a-module-and-a-program.md) to go to a module and back during one, so a routine can be dropped and started again. One that must not repeat itself, such as the one that fires events, [has to say so](../how-it-works/how-does-our-module-run-a-features-routine.md#how-the-core-feeds-one).
- **All routines share one module.** Separate slots don't keep a crash apart, and an error in one routine stops them all. So [their code is checked](../how-it-works/how-does-our-module-run-a-features-routine.md#adding-one) for the commonest causes.
- **Two cores on one sim would write the same slots.** We left that out, since only a developer could run into it.

## History

- 2026-10-15: The core wrote one control slot every 200ms, with the session's state and a counter, and the module acted on that state. After a second of silence it unfroze the aircraft and cleared every variable of ours that held something back. It would have tied the features together.
