---
title: How does a ray meet the aircraft model?
about: [figures/aircraft-model]
date: 2026-11-04
code: [src/engines/ray-cast/src, src/engines/aircraft-model/src/model.rs, src/engines/aircraft-model/src/build.rs, src/engines/msfs-gltf/src/lib.rs, src/features/avatars/core/src/mouse.rs, src/features/avatars/core/src/lib.rs]
---

The ray is turned into each part's own frame and tested against a tree of boxes around that part's triangles, and the nearest triangle it meets, among the parts that show, is the hit. A pilot's click casts one, from their camera through the cursor, so their [figure](../../parts/figures.md)'s hand goes where they clicked: [How does Dual Input find the spot a pilot clicked?](how-does-dual-input-find-the-spot-a-pilot-clicked.md) says where the ray comes from and what the hit becomes. The model is [the aircraft model](../../parts/figures/aircraft-model.md), Dual Input's own copy of the aircraft's 3D model, posed first ([How does Dual Input pose an aircraft's model?](how-does-dual-input-pose-an-aircrafts-model.md)). `ray-cast`, one of its engines, does the cast.

## The boxes, built once

When the model is built, each distinct mesh gets one tree of boxes, a bounding volume hierarchy, or BVH, in the mesh's own space (`build` in `src/engines/ray-cast/src/build.rs`). Each box splits in two at the cheapest of 12 planes across the longest side of the box around its triangles' centers, counting each half's triangles by its box's surface area, until a box holds 4 triangles or fewer, or up to 16 when no split costs less. A mesh that several parts of the model share is read and built once: in the 58P's outside, a mesh lists the same positions and triangles twice 31 times, and meshes are reused across 28 parts (read in bksq-aircraft-baronpro 0.1.1, the aircraft-model research of 2026-10-17, `experiments/areas/avatars/results/2026-10-17-aircraft-model-research.txt`).

Each part of the model that has a mesh is placed by its own transform. Posing moves those places and rebuilds no tree.

## A cast

For each part that shows (`cast` in `src/engines/aircraft-model/src/model.rs` and in `src/engines/ray-cast/src/cast.rs`):

1. **Its box in the aircraft's frame first.** A ray that misses the box around the part as it's placed, or meets it only beyond the nearest hit so far, skips the part.
2. **The ray turned into the part's frame,** without being made unit length again, so a hit's distance means the same in every part.
3. **Down its tree,** the nearer box of each pair first, so the farther is often skipped once a hit is nearer than it.
4. **Each triangle met from either side,** since a cockpit's surfaces are seen from both.

The nearest hit within 20m wins (`MOST` in `src/features/avatars/core/src/mouse.rs`), well beyond the 11.3m a pilot on foot clicked the 58P's outside from ([measured in the sim](../findings/how-closely-does-a-click-ray-find-the-control.md#on-the-outside), parked, on 2026-10-03). It gives the point in the aircraft's frame, the surface's direction there, turned to face the ray, and the part it met. A ray that meets nothing brings no hand.

In the Baron 58P, a cast with its posing took 86µs at the 99th percentile, and in the Bluebird 757-200, with about 19 times as many triangles, 31µs (measured on our development machine with no sim running on 2026-11-04, the 58P's by `src/engines/aircraft-model/tests/installed.rs`, with no raw result kept of either).

## What it passes through

- **Hidden parts.** A part the aircraft's visibility code hides, with everything that hangs from it. Probing the 58P's cockpit, 13 rays passed a hidden part to hit what was behind it (measured in the sim, parked, by a test program that ran all 51 of the cockpit's visibility codes, `experiments/areas/avatars/results/p21-yoke-hands-2026-10-03-10-17-37.txt`).
- **Invisible materials.** A mesh whose material is marked `ASOBO_material_invisible` is never drawn, so the model leaves it out. The Comanche wraps its panel and cabin in invisible shells of this kind (read in a2a-aircraft-pa24 2.1.3).
- **Skinned meshes,** which bend with a skeleton the cast doesn't follow, so they're left out too. The 58P has none, and the Comanche's cockpit has 32,786 skinned triangles of its 683,446 (read in its files, the research of 2026-10-17).
- **Whatever the files don't hold,** such as an instrument with a model of its own: a ray toward the Comanche's GPS units meets the panel behind them ([How does Dual Input find an aircraft's model files?](how-does-dual-input-find-an-aircrafts-model-files.md#what-it-doesnt-read)).

A part the model leaves where its file stores it is met there, and not where the sim draws it. Under the 58P's nose, a ray up from the ground met a gear door 0.3m up, since the model has the nose gear stowed, so a click where the sim draws the nose wheel met nothing (found by replaying the recording of a session in the sim on 2026-11-17, `experiments/areas/avatars/results/2026-11-17-stage-16b-session-on-foot-replay.txt`).

## Why a hit needs no correction

The model's own space is the aircraft's frame: meters from its reference point, x to the left, y up, z forward, as the camera and the profile's locations are given.

- In the A2A Comanche, parked, the sim placed its two seats where the cockpit model puts its `PILOT_1` and `PILOT_2` parts, within 8mm, the two seats agreeing on the difference within 5mm. The camera read in the aircraft's frame sat within 4mm of where the aircraft's own camera settings put it ([measured in the sim](../findings/how-closely-does-a-click-ray-find-the-control.md#why-the-hit-needs-no-correction) on 2026-10-03, the 5mm in `experiments/areas/avatars/results/p18-hand-controls-2026-10-03-07-41-44.txt`).
- In the Baron 58P, the pilot's seat and the model's `PILOT_1` lay within 3mm forward and up, and the same distance either side of the centerline, so the model lines up within about 3mm if the cabin is symmetric ([measured in the sim](../findings/how-closely-does-a-click-ray-find-the-control.md#why-the-hit-needs-no-correction) on 2026-10-03).

So the hit is used as it comes, and clicks on known spots in the Comanche landed within 2mm of them ([measured in the sim](../findings/how-closely-does-a-click-ray-find-the-control.md#in-the-cockpit), parked, on 2026-10-03).

## Inside the aircraft or outside it

The ray goes into the interior model, the cockpit and cabin, while the camera is inside the aircraft, and into the exterior otherwise: in an outside view, such as a chase view, and always on foot (`cast` in `mouse.rs`).

The model says whether a point is inside (`inside` in `model.rs`): inside the box around the interior model as its file stores it, invisible shells included, since the Comanche draws its cabin's extent with them. In the 58P, a chase view behind the tail counted as outside, and a camera moved back down the cabin as inside (seen in the sim at Providence on 2026-11-05, with no raw result kept). On a PC that can't read the model, the box around the seats' eyes takes its place, as [Where does a pilot's figure sit or stand?](where-does-a-pilots-figure-sit-or-stand.md#inside-the-aircraft-or-outside-it) says.
