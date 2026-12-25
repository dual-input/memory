---
title: How does a PC show another pilot's traffic?
about: [traffic, sim/objects]
date: 2026-11-21
code: [src/features/traffic/core/src/receive.rs, src/features/traffic/core/src/count.rs, src/features/traffic/core/src/packs.rs, src/features/traffic/routines/src/lib.rs, src/engines/object-mirror/src/playout.rs, src/engines/messages/src/traffic/slots.rs]
---

It creates each aircraft the sharing pilot has around them in its own sim, freezes it so the sim doesn't move it, and moves it every frame along the path the sharing pilot's PC reported, one second behind.

One pilot in a session shares their AI traffic, the other aircraft that the sim or an add-on flies around them. That pilot is the traffic host. This note is about every other pilot's PC, and the aircraft it creates are called copies. What it gets is an identity for each object, which says what it is, and its states, which say where it is and how it looks ([how one pilot's traffic reaches the others](how-does-one-pilots-traffic-reach-the-others.md)).

Two pieces share the work. The core, the Dual Input program on each pilot's PC, creates, dresses, and removes the copies. `Traffic`, a routine in Dual Input's module inside the sim, moves them.

## When a copy is made

A PC shows copies while its own pilot is [in the flight](when-is-a-pilot-in-the-flight.md) and another pilot shares. It makes one as soon as it has both an identity and a state for the object:

- **A state that comes before its identity** waits for it up to 10 seconds.
- **When the pilot enters the flight,** every object the PC already knows of gets its copy at once.

What each pilot sends is kept apart from what the others send, whoever shares at the moment.

## How a copy is made

1. **Created.** The core asks the sim for an aircraft with the original's title, livery, and tail number, where the newest state puts it. A title is the name of the aircraft and variant the sim knows it by.
2. **Released and frozen.** Once the sim gives the copy its number, the core tells the sim's own AI to let go of it and sends it the sim's three [freeze](../../parts/sim/freezing.md) events, so it stays wherever it's written.
3. **Dressed.** The core writes its landing gear and five lights, its four flap surfaces, and which engines run. It writes each group again only when it changes. An aircraft is created with its engines running, so a parked one needs them turned off.
4. **Handed to `Traffic`,** with its first position.

The gear and lights, the flaps, and each engine are written separately. If an aircraft's model won't take one of them, only that one is lost. A ground object, such as a pushback tug, takes none of them, so it isn't dressed.

[Objects](../../parts/sim/objects.md) has what a program can do with an object in general.

### When the sim lacks the aircraft

The sim refuses to create a title it doesn't have. The core then creates a stand-in with the same tail number: `Asobo PassiveAircraft Citation CJ4` for an airplane, and `Asobo PassiveAircraft B505` for a helicopter. Both come with the sim. A ground object has no stand-in. If the stand-in is refused too, the aircraft is missing, and isn't tried again until its copy would be made anew for one of the reasons in the table below.

The core doesn't look up beforehand which aircraft this sim has. Our fork of FS Copilot, another developer's shared-cockpit app, asked the sim for such a list. It arrives in parts, and an aircraft looked up before its part had come would have kept its stand-in for no reason. [What happens when a program creates an aircraft the sim lacks?](../findings/what-happens-when-a-program-creates-an-aircraft-the-sim-lacks.md) has what the sim does.

## How a copy moves

Each state carries the moment it was read, by the sharing PC's clock. The core moves that onto its own clock ([how it knows the difference](how-does-a-core-estimate-another-pcs-clock.md)) and passes the state to `Traffic`. Until the two clocks have been compared, just after the PCs connect, copies stand where they were created.

On every frame of the sim, `Traffic` works out where each copy was one second ago:

- **Between two readings,** it's on the straight line between them, and each angle turns the short way round. Its speeds are the newer reading's. On a frozen aircraft, those only drive animations and sounds.
- **Past the newest reading,** it goes on along the same line for as long as the last two readings were apart, at most 0.6 seconds. With two readings a second, that's half a second. Then it holds still.
- **Before its oldest reading,** it holds there. So a copy of a moving aircraft stands still for up to a second after it's made.
- **A reading no newer than the newest** is dropped.

`Traffic` writes only the values that changed since the last frame, so a parked copy costs no writes at all. It ends when there's no copy left, and starts again with the next. [Why is shared traffic drawn a second behind?](../decisions/why-is-shared-traffic-drawn-a-second-behind.md) has the reasons for all this, and [do traffic copies move smoothly?](../findings/do-traffic-copies-move-smoothly.md) how well it works.

**Copies show on the cockpit's traffic display too,** such as a TCAS, since the sim lists [an aircraft a program made](../findings/does-the-sim-move-an-object-by-the-velocity-written-to-it.md#as-traffic) as traffic. Our test pilot saw them on the Black Square Baron 58P's on 2026-11-15, the one aircraft we've looked in.

## What removes a copy

| What happens | Which copies go | What the PC still remembers |
| --- | --- | --- |
| The sharing PC says the object is gone | That one | Nothing about it |
| No state for it in 15 seconds | That one | Its identity and newest state. Its next state makes it again |
| This pilot leaves the flight, or loads another | All | Every identity and newest state, so they come back with the pilot |
| Someone else takes over sharing, or it's switched off | All | Nothing from the pilot who shared |
| The session ends | All | Nothing |
| Traffic's connection to the sim is lost | All, since the sim removes what a lost connection created | Every identity and newest state. Each copy comes back at its next state |

- **If a copy has to go while the sim is still creating it,** it's removed as soon as it arrives.
- **A pilot who takes over sharing** first has their own copies removed. Until the sim has done that, their PC leaves those out of what it shares.
- **Unloading a profile,** the file that says which switches to sync, leaves the copies alone.

## The two counts

The Traffic tab warns a receiving pilot with two numbers ([what the tab shows](../decisions/what-do-the-traffic-and-atc-audio-tabs-show.md)). They're counted like this:

- **Aircraft that couldn't be shown:** the airplanes and helicopters that are a stand-in or missing. Ground objects don't count, since a tug that's missing says nothing about the pilot's traffic packs.
- **Aircraft that aren't the sharing pilot's:** every 10 seconds, the core asks the sim for all aircraft and helicopters within 200km, and leaves out the pilot's own and the copies. The number shows only once two counts in a row found some, because a copy the sim has only just created can be miscounted once. A count of zero clears it at once.

## How it finds this PC's traffic packs

A traffic pack is an add-on that brings the airliners and liveries that AI traffic uses. The tab lists the ones installed, for pilots to compare.

The core reads the sim's `UserCfg.opt`, for the Steam and the Microsoft Store edition, to find where packages are kept. There it looks through `Community`, `Community2024`, and the two folders for packages from the sim's own store. It lists each package whose folder name starts with one it knows, with the version in its `manifest.json`. It knows one so far, `fsltl-traffic-base`, FSLTL's pack.

A folder without a `manifest.json` isn't listed. So a pack that's streamed from the sim's servers, which leaves none on the disk, doesn't show at all.

## Known limits

- **Copies can float or sink.** The sim doesn't hold a frozen aircraft to the ground, so it sits at the height it had in the sharing pilot's sim. Where the two pilots have different scenery, that can be above or below the ground.
- **A pilot's own AI traffic stays.** Dual Input hides nobody's traffic. It only counts it, and asks the pilot to turn it off. It couldn't remove it: SimConnect, the sim's interface for outside programs, lets a program remove only [the objects it created itself](https://docs.flightsimulator.com/msfs2024/retail/programming-apis/simconnect/api-reference/ai-object/simconnect_airemoveobject/). And if it only hid it, ATC would talk to aircraft the pilot can't see.
- **Spoilers stay in.** They aren't among what's read from the original, so a copy lands without them.
- **Flaps may be out less far than the original's.** The airliners of FSLTL, a traffic pack, work out their own flaps, partly from the vertical speed and the spoilers, which a copy isn't given ([the finding](../findings/what-do-an-ai-aircrafts-lights-and-flaps-read.md#flaps)).
- **Most ground vehicles are missing.** Only the sim's own pushback tugs are shared. The vehicles of GSX, an add-on for ground services, show only in the sim that runs it, and an aircraft pushed back by a tug that isn't shared rolls back by itself on the others' screens ([which traffic is shared](../decisions/which-of-a-sims-traffic-is-shared.md)).
- **Copies are staler than the crew's own aircraft.** On a PC that follows, which draws that aircraft 0.4 seconds behind, it's by 0.6 seconds. On the pilot flying's PC, when another pilot shares, it's by the full second.

Not known yet, and [to try in one session](../items/try-the-rest-of-traffic-and-atc-in-the-sim.md):

- Whether the sim removes a program's objects by itself when a pilot loads another flight.
- Whether other players in the sim's multiplayer count as aircraft that aren't the sharing pilot's.
- Whether the tug that pushes back the pilot's own aircraft is among what's shared. In the one try, on 2026-11-15, the sim's pushback brought no tug at all.
- Whether a real sim creates the copy of a tug. The recording we played into one that day has three, and the sim refused nothing, but nobody noted seeing them.

## Where to check

- `Receiving` in `receive.rs`: `create`, `created`, and `refused` make a copy, `dress` dresses it, `settle` follows the role and the flight, and `upkeep` looks for copies gone quiet once a second.
- `Traffic` in `src/features/traffic/routines/src/lib.rs`, and `place` in `playout.rs`, which holds the rules for between and past the readings, with a test of each.
- `Counting` in `count.rs`, and `list` in `packs.rs`.
- The bench's scenario, `node tools/bench.ts traffic`, runs whole cores against a stand-in for the sim. The session in the sim is in `experiments/areas/traffic-atc/results/p03-sim-session-2026-11-15.txt`.

## History

- 2026-11-21: Unloading a profile closed traffic's connection to the sim, so every copy went and was made again.
- 2026-11-15: The helicopter's stand-in was `Asobo PassiveAircraft Bell 407`, which MSFS 2024 doesn't have, so it was refused as well.
- 2026-11-15: `Traffic` wrote all 12 values of every moving copy each frame, changed or not.
