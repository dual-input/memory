---
name: Objects
also: [SimObject, simulated object, AI object, spawn, object ID, StaticObject, sim.cfg, SimConnect_AICreateSimulatedObject_EX1, AICreateNonATCAircraft_EX1, AIRemoveObject, AIReleaseControl, GSX, level of detail, LOD, minSize, glTF, fspackagetool]
date: 2026-12-24
code: [src/engines/sim-client/src/client.rs]
---

Objects are the things in the sim's world that a program can add and move while the sim runs, such as a person, a vehicle, or another aircraft. Dual Input's [figures](../figures.md), the simple people that show where the other pilots are, are objects.

## How a program uses one

1. **A package ships it.** An object has a title, a category, and a 3D model, which its `sim.cfg` names. The category is the kind of thing it is, such as `StaticObject` or `GroundVehicle`, and it decides how the sim moves it. [Packages](packages.md) are the folders the sim loads add-ons from.
2. **The program creates it by its title,** through [SimConnect](simconnect.md), the sim's interface for outside programs, and gets a number back, the object's ID.
3. **It holds the object** with the sim's three [freeze](freezing.md) events, sent to that ID, so the sim doesn't move it.
4. **It moves it** by writing the object's position and attitude, the same `A:PLANE` [variables](variables.md) an aircraft has.
5. **It changes how it looks** by writing variables of the object's own, which its model reads. Those are [`Z:` variables](../../notes/findings/what-is-a-z-variable.md).

An object goes when the program removes it, or when the connection that created it closes. A program can remove only [the objects it created itself](https://docs.flightsimulator.com/msfs2024/retail/programming-apis/simconnect/api-reference/ai-object/simconnect_airemoveobject/).

The sim has objects of its own too. It keeps an invisible one at each [seat](seats.md), and the pilot's own character is one, the [avatar](avatar.md).

## Placing and moving one

- [How does a spot in the aircraft become a place on the earth?](../../notes/findings/how-does-a-spot-in-the-aircraft-become-a-place-on-the-earth.md) The sums, with the signs and the shape of the earth the sim uses.
- [What holds an object still in a moving aircraft?](../../notes/findings/what-holds-an-object-still-in-a-moving-aircraft.md) Only the sim itself. A program's own writes come close, and shake when frame times vary.
- [Does the sim move an object by the velocity written to it?](../../notes/findings/does-the-sim-move-an-object-by-the-velocity-written-to-it.md) Only an aircraft, a hot air balloon, an airship, and a parachute.

## Aircraft, and what stands around an airport

- [What happens when a program creates an aircraft the sim lacks?](../../notes/findings/what-happens-when-a-program-creates-an-aircraft-the-sim-lacks.md)
- [Do traffic copies move smoothly?](../../notes/findings/do-traffic-copies-move-smoothly.md) An aircraft that's frozen and written every frame, against one the sim moves.
- [What do an AI aircraft's lights and flaps read?](../../notes/findings/what-do-an-ai-aircrafts-lights-and-flaps-read.md)
- [Which ground objects stand around a busy airport?](../../notes/findings/which-ground-objects-stand-around-a-busy-airport.md)

## People

- [Which people can a program show and walk?](../../notes/findings/which-people-can-a-program-show-and-walk.md) Those an add-on ships, but not the sim's own.
- [Can our figures be made of the sim's own people?](../../notes/findings/can-our-figures-be-made-of-the-sims-own-people.md) Yes, through a model of ours that names their parts.

## Models of our own

- [What can a model of our own do in the sim?](../../notes/findings/what-can-a-model-of-our-own-do-in-the-sim.md) Move, change size and color, and hide its parts, but not stretch them.
- [How does the sim pick a model's level of detail?](../../notes/findings/how-does-the-sim-pick-a-models-level-of-detail.md) By its size on screen, hidden parts included.
- [What do many figures cost the frame rate?](../../notes/findings/what-do-many-figures-cost-the-frame-rate.md) About 0.02ms each in view for an early model of ours, and almost nothing out of view.
- [What does Build and Mount reload without a restart?](../../notes/findings/what-does-build-and-mount-reload-without-a-restart.md) A changed model, among others.
- [How does a package ship a texture of its own?](../../notes/findings/how-does-a-package-ship-a-texture-of-its-own.md)
- An object of ours can't carry a page: [it runs no HTML gauge](../../notes/findings/which-objects-does-the-sim-run-an-html-gauge-on.md), and [a livery painting on it doesn't show](../../notes/findings/can-a-livery-painting-show-a-page-on-an-object-of-ours.md).

## What Dual Input does with them

- **The figures.** [How does each PC draw the figures?](../../notes/how-it-works/how-does-each-pc-draw-the-figures.md) They still [shake in flight](../../notes/items/the-figures-shake-in-flight.md), which is why [a figure will be a parachute](../../notes/decisions/why-will-a-figure-be-a-parachute-carried-by-its-velocity.md).
- **[Traffic](../traffic.md).** Every other pilot's PC shows the aircraft around one pilot as objects, copied from that pilot's sim. [How does a PC show another pilot's traffic?](../../notes/how-it-works/how-does-a-pc-show-another-pilots-traffic.md)

In the code, `create`, `create_aircraft`, `release`, and `remove` in `src/engines/sim-client/src/client.rs` make the SimConnect calls. The other notes on how the sim behaves are under [the sim](../sim.md).
