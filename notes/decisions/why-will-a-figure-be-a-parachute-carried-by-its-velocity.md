---
title: Why will a figure be a parachute carried by its velocity?
about: [figures]
date: 2026-12-21
rests_on: [does-the-sim-move-an-object-by-the-velocity-written-to-it, can-our-figures-be-made-of-the-sims-own-people]
---

Because a parachute is the only kind of object we found that the sim carries by the velocity written to it without counting it as traffic, and it can still be the sim's own animated person. It keeps its seat to within a millimeter or two in flight, where today's figures shake by centimeters.

Today's figures are still frozen and placed a frame ahead, and [the figures shake in flight](../items/the-figures-shake-in-flight.md) is the item for changing that. [Figures](../../parts/figures.md) are the people that show each pilot to the rest of the crew.

## What we decided

On 2026-12-21 we decided (user) that a figure will be an object of the sim's `Parachute` kind, whose model is [one of the sim's own people](../findings/can-our-figures-be-made-of-the-sims-own-people.md), so it breathes, looks, and reaches as they do. Every frame, Dual Input's module inside the sim will put it where its seat is now, give it the aircraft's velocity in its own frame, as `VELOCITY BODY X`, `Y`, and `Z`, and add a correction for the parachute's own drag, which the sim applies within each frame. The sim then moves it by the next frame's length, as it moves the aircraft, however long that frame takes.

## What it was chosen over

| Way | Why not |
| --- | --- |
| Today's: frozen, and placed a frame ahead by what the aircraft moved in the last frame | A frame longer or shorter than the last leaves it off. With the frame rate free, it was 37mm to 50mm from the seat in the middle, and 126mm to 168mm in one frame of 20 ([measured](../findings/does-the-sim-move-an-object-by-the-velocity-written-to-it.md#todays-way-in-the-same-flights)) |
| An aircraft, a hot air balloon, or an airship, carried by the velocity | Each sat within 1mm of the seat, but each is [traffic](../findings/does-the-sim-move-an-object-by-the-velocity-written-to-it.md#as-traffic): the Baron's GTN gave a traffic alert for the aircraft, and a G1000 showed all three. A figure that shows on TCAS can't be used (user, 2026-12-20), and nothing we tried kept them off the sim's traffic list |
| Any other kind of object | None we tried [follows the velocity](../findings/does-the-sim-move-an-object-by-the-velocity-written-to-it.md#as-other-kinds-of-object) |
| A visual effect the sim carries on the aircraft | An effect's only mesh is [rigid](https://docs.flightsimulator.com/msfs2024/retail/devmode/editors/vfx-editor/nodes/staticmesh/index.md), so a figure would be rigid pieces without the bending body, face, and looks of the sim's people (user, 2026-12-21). Not tried in the sim |

Attaching the figure through the aircraft's own files, and the sim's own copilot, weren't looked into: the item lists what's open about each.

## What it costs

The parachute's drag can't be taken away: nothing we set changed it, and turning it didn't help ([as a parachute](../findings/does-the-sim-move-an-object-by-the-velocity-written-to-it.md#as-a-parachute)). The correction leaves a shiver of about a millimeter from frame to frame, and a long frame makes it jump, after which the correction overshoots for two frames. Our test pilot could see it beside an aircraft figure that sat still. It barely passed: it could pass for turbulence, and we allow it only because nothing better was found (user, 2026-12-21). So it's a known limit we accept for now, and a better way would replace it.

Not tried yet: taxiing, several figures at once, and aircraft other than the Baron 58P.
