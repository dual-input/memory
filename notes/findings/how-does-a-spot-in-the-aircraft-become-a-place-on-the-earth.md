---
title: How does a spot in the aircraft become a place on the earth?
about: [sim/objects, sim/variables]
date: 2026-10-04
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, Cessna C152 Aerial Advertising, inibuilds-aircraft-a350 1.2.6]
code: [src/features/avatars/routines/src/earth.rs, src/engines/aircraft-model/src/frame.rs, tools/figure-viewer/src/place.rs, experiments/areas/avatars/tools/frames.mjs]
---

Turn the spot by the aircraft's heading, pitch, and bank, then go that far north, east, and up from the aircraft's reference point, on an earth that's slightly flattened as the real one is. Two things are easy to get wrong. In the sim, nose up and right wing down are negative numbers. And on a perfectly round earth, a seat 26m from the reference point lands 14cm off.

Anyone who puts an [object](../../parts/sim/objects.md) in a cockpit needs this. The sim takes an object's place as latitude, longitude, and altitude, while a seat is known as meters from the aircraft's reference point, the point the sim gives as the aircraft's own place. Dual Input does it for its [figures](../../parts/figures.md), the simple people it draws where the other pilots are.

## The sums

The aircraft's place and attitude come from six [variables](../../parts/sim/variables.md): `A:PLANE LATITUDE`, `A:PLANE LONGITUDE`, `A:PLANE ALTITUDE`, `A:PLANE HEADING DEGREES TRUE`, `A:PLANE PITCH DEGREES`, and `A:PLANE BANK DEGREES`. For a spot `f` meters forward, `r` right, and `d` down:

```text
h = heading    p = −pitch    b = −bank

north = f·cos p·cos h + r·(sin b·sin p·cos h − cos b·sin h) + d·(cos b·sin p·cos h + sin b·sin h)
east  = f·cos p·sin h + r·(sin b·sin p·sin h + cos b·cos h) + d·(cos b·sin p·sin h − sin b·cos h)
down  = −f·sin p      + r·sin b·cos p                       + d·cos b·cos p

e² = F·(2 − F)    w = √(1 − e²·sin²(latitude))
M  = A·(1 − e²) / w³    N = A / w

latitude  += north / M                      (radians)
longitude += east / (N·cos(latitude))       (radians)
altitude  −= down / 0.3048                  (feet)
```

`A` is 6,378,137m and `F` is 1/298.257223563, the size and flattening of WGS 84, the model of the earth that GPS uses. `M` and `N` are the radii, in meters, of the earth's curve north to south and east to west at that latitude.

Dual Input writes a spot as x to the left, y up, and z forward, so there `f` is z, `r` is −x, and `d` is −y ([the two frames](../how-it-works/how-does-a-profile-place-the-figures.md#the-two-frames)).

## How we know the signs

The sim keeps an invisible object at each [seat](../../parts/sim/seats.md) and carries it with the aircraft, so it shows what the right sums give. On 2026-10-03, in the C152 at about 116 kt, a module of ours predicted the passenger seat's object, `SEAT_C152_Pax`, every frame for 12 seconds, with pitch from −12° to 16° and bank from −29° to 35°:

| Signs tried | Off by, from the last frame's aircraft | Off by, from this frame's |
| --- | --- | --- |
| Nose up and right wing down both negative | 0.6cm | 1.77m |
| The other three pairs | 6cm to 8cm | About 1.77m |

So both are negative, and the turns go in the usual order of heading, pitch, bank. It also shows that a seat object's place is a frame old when a module reads it. What a module writes shows a frame late as well, so in flight an object of our own is [aimed a frame ahead](what-holds-an-object-still-in-a-moving-aircraft.md#written-from-inside-the-sim).

## How we know the earth's shape

On 2026-10-04 an A350-900 of iniBuilds stood parked just south of the equator, at latitude −0.90°. Its pilots sit about 26m ahead of its reference point, where a small error shows. The sim [gives the camera's place](what-does-simconnects-camera-reading-give.md) both in the aircraft's frame and in the world, so we turned the second into the first and compared:

- **On a round earth of 6,371km,** the spot was 14.0cm too far back and 3.2cm too far left. Our test module and the test programs' `lib/frames.mjs` and `lib/pose.mjs` still use one, so don't copy the sums from them.
- **On WGS 84,** the two agreed within 0.1cm. So the sim's latitudes and longitudes are WGS 84's.

The error grows with the distance from the reference point, and depends on the latitude (arithmetic):

| Latitude | Going north or south | Going east or west |
| --- | --- | --- |
| 0.90° south | 0.56% off | 0.11% off |
| 43.8° north | 0.08% off | 0.27% off |

It's at most 0.56% anywhere. A seat within 2m of the reference point lands within 1.1cm, which is why nobody noticed in a C152 or a Baron 58P.

For the A350's seat, the test program then sent the module a spot shifted by 14.0cm forward and 3.0cm right, to cancel the error. Nobody measured where the figure then landed.

## What Dual Input does

`place` in `earth.rs` does the sums above for each figure, with WGS 84's radii at the aircraft's latitude. The figure also takes the aircraft's attitude, turned about the aircraft's own down axis by the way it faces. `in_frame` is the way back.

**The same sums are in four places, so change them together:** `place` and `in_frame` in `earth.rs`, `world_to_frame` in `src/engines/aircraft-model/src/frame.rs`, and `tools/figure-viewer/src/place.rs`. The third turns a place in the world, such as the camera's, into the aircraft's frame.

**One thing they leave out** is how high the aircraft is. At 10km up, a degree of latitude is 0.16% longer than on the ground, which would put a figure in an A350's seat about 4cm too far from the reference point. That's arithmetic from reading the code, and nobody has looked for it in the sim.

## Where to check

- **The signs:** `p15-attitude-2026-10-03-07-03-58.txt` in `experiments/areas/avatars/results/`. An earlier run that day, `-07-01-58.txt`, gave the same answer.
- **The earth's shape:** `experiments/areas/avatars/tools/frames.mjs` compares the two cameras. Its output wasn't saved, and the numbers are in the header of `experiments/areas/avatars/p27-a350-figure.mjs`. `p27-a350-figure-2026-10-04-16-22-59.txt` has the shift that was sent.
- **The write-ups:** [the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md), entries of 2026-10-03 on nose up and right wing down, and of 2026-10-04 on the sphere earth.
- **The code:** the tests in `earth.rs`, such as `a_point_placed_in_the_world_comes_back_to_where_it_was_in_the_frame`.
