---
title: Does the sim move an object by the velocity written to it?
about: [figures, sim/freezing]
date: 2026-12-20
evidence: measured
seen_on: [MSFS 2024 1.9.37.0]
---

None of the 13 kinds of object we tried moved: each stayed where it was last put, whatever velocity it was given. An aircraft may be different, but we didn't try one.

We tried it to stop [the figures shaking in flight](../items/the-figures-shake-in-flight.md). Today's figures are frozen and placed a frame ahead, by what the aircraft moved in the last frame, so a frame that takes longer or shorter than the last leaves them off. The idea was to put the figure where the seat is now and give it the aircraft's velocity, so the sim would move both by the same frame, however long it took.

## What we did

On 2026-12-20, a pilot's own avatar sat in the right seat of the Baron 58P, as each kind of object in turn. The sim's SDK lists these kinds for a `sim.cfg`, and we left out the ones that are clearly something else, such as `Train` and `VDGS`: `StaticObject`, `SimpleObject`, `SimpleObjectSim`, `Container`, `GroundVehicle`, `Boat`, `Animal`, `FlyingAnimal`, `Human`, `Parachute`, `AircraftPilot`, `ProceduralCharacter`, and `CharacterSim`.

The Baron was put 3,000 ft up with nobody at the controls, at about 150 kt over the ground, with the frame rate free at about 80 frames a second. None of the objects was frozen. Every frame, a module of ours in the sim wrote the aircraft's `VELOCITY WORLD X`, `Y`, and `Z` to the object. In one try, the module also put the object in the seat every frame. In another, it put the object there once and then only gave the velocity. The module then read where the object was in each frame, before writing anything.

## What happened

- **Put in the seat every frame, they sat exactly one frame's travel behind it,** about 1m. That's what the module wrote, a frame late, which is also why today's figures are aimed a frame ahead. The sim added nothing from the velocity in that frame. This held in level flight and in a 30° bank.
- **Given only the velocity, they were left behind**, about 240m after five seconds.
- **Some kinds moved by their own physics,** and that made it worse, not better. `SimpleObject`, `SimpleObjectSim`, `Container`, `GroundVehicle`, `Animal`, and `Boat` were 1.1 to 1.3 frames behind in level flight, and up to 3.4 in the bank, and they dropped 30cm or more. `Parachute` was half a frame behind, by something of its own: it didn't keep the velocity we wrote.
- **Today's way did as before, in the same flight.** Frozen and aimed a frame ahead, the figure was 48mm from the seat in the middle, and 167mm in one frame of 20.

Keeping the velocity didn't make an object move. `StaticObject`, `AircraftPilot`, and `CharacterSim` still had it when it was read back a frame later, in every try, and sat as far behind as the rest.

## Aircraft

In our FS Copilot work, the sim moved traffic aircraft between position samples half a second apart, by the velocities written to them (FS Copilot fork, `record/traffic-atc/docs/build/log.md`, 2026-09-06). A developer wrote that only aircraft and ground vehicles react to a velocity, and ground vehicles didn't here. So an aircraft is the one kind left. A figure that was an aircraft would count as traffic, which ATC, traffic displays, and other add-ons see.

## How we know

The run is `experiments/areas/avatars/results/p60-carried-by-speed-2026-12-20-20-44-41.txt`, from `p60-carried-by-speed.mjs`, with version 0.7.0 of the module `crosscheck-p12-follow`. Every frame is in a `.full.json` beside it, kept on the PC that ran it, since it's 10 MB.
