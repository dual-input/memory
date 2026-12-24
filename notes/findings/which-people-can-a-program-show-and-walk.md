---
title: Which people can a program show and walk?
about: [sim/objects, figures]
date: 2026-10-02
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, Cessna C152 Aerial Advertising, GSX Pro 4.0.19]
code: [experiments/areas/avatars/p02-figures.mjs, experiments/areas/avatars/p04-walk.mjs, experiments/areas/avatars/p05-seated.mjs]
---

The people an add-on ships with a model of their own, such as the passengers and ground crew of GSX. The sim's own people stay invisible when a program creates them. A program walks a person by moving their animation along, frame by frame, as they cover the ground.

GSX is an add-on that brings ground crews and passengers to the sim. We tried its people on 2026-10-02, while looking for a way to show the other pilots, which Dual Input now does with [figures](../../parts/figures.md) of its own. All of it was seen in the C152, with our test pilot on foot at the gate or in the cockpit.

## Who shows

A program asks SimConnect, the sim's interface for outside programs, to create an [object](../../parts/sim/objects.md) by its title:

| Title | Its `A:CATEGORY` | What our test pilot saw |
| --- | --- | --- |
| `CharacterSim_Female_Heavy`, `CharacterSim_Male_Thin`, the sim's own | `ProceduralCharacter` | Nothing |
| `FSDT_Passenger_CASUAL_M_0030`, `FSDT_Passenger_BUSINESS_F_0024`, `FSDT_Passenger_PILOT_02`, `FSDT_Marshaller_02`, `FSDT_cleaning_crew_M_0020`, GSX's | `GroundVehicle` | Each one, 4m in front of them |
| `FSDT_Passenger_CASUAL_M_0030_SEATED`, GSX's | `StaticObject` | A seated passenger |

- **The sim's own people** were created with no error, and read back at the spot we gave. Other developers have [reported the same](https://devsupport.flightsimulator.com/t/simconnect-injections-in-fs2024/11769). SimConnect's list of what can be created, `SimConnect_EnumerateSimObjectsAndLiveries`, doesn't have them either, so we took their titles from people near the gate.
- **There's a way around it,** found in December: a model of our own that names the sim's skeleton, faces, and clothes ([can our figures be made of the sim's own people?](can-our-figures-be-made-of-the-sims-own-people.md)).
- **GSX's people** are in that list among the ground vehicles.

## Keeping one beside a pilot

We froze one of GSX's passengers, so the sim wouldn't move them, and wrote their place in every frame: 4m in front of where the pilot had been 300ms earlier. In 30 seconds, 930 writes ran with no error. The passenger kept up, turned with the pilot, and stayed on the ground, but slid with their legs still.

That was on foot, written from outside the sim. In a flying aircraft it takes more ([what holds an object still in a moving aircraft?](what-holds-an-object-still-in-a-moving-aircraft.md)).

## Making one walk

Each of GSX's standing people has one long animation, with standing and walking in different parts of it. The model shows the frame that a variable of its own object holds (read in the files of GSX Pro 4.0.19):

| | Passenger | Cleaner |
| --- | --- | --- |
| The variable that picks the frame | `A:VELOCITY BODY Y` | `A:WAGON FRONT LINK ORIENTATION` |
| Standing | Frames 0 to 140 | Frames 90 to 138 |
| Walking | Frames 155 to 260 | Frames 139 to 203 |

Those variables mean something else elsewhere, and GSX borrows them to carry a number. Each person's `sim.cfg` lists its frames, which play at 30 a second. Writing the object's real speed did nothing, since nothing in the model reads it.

- **Walking in place.** We wrote the walking frames in turn, and both of them walked.
- **Walking with the pilot.** For 30 seconds the passenger kept 4m in front of the pilot. While they moved, we moved the walk along by the distance covered, 3.57m for each time through, and while they stood, we played the standing part by time. Our test pilot found the steps close enough to tune later.

## Sitting

GSX's seated people are separate objects, and their animation plays by itself. One put on the C152's passenger seat, `SEAT_C152_Pax`, breathed and shifted with nothing written. It sat a seat's height too high, because the model's origin is at its feet, while the sim's [seat object](../../parts/sim/seats.md) marks where a person sits. A standing passenger put on the same seat stood up through the aircraft.

## What holds for Dual Input

- **It ships its own figure,** `DUALINPUT_FIGURE_PILOT`, as we concluded then, and uses nothing of GSX's. It's a `StaticObject`, like the seated passenger, and its origin is at the hips, so it sits where a seat is marked.
- **It walks by the distance covered too,** but without a recorded walk. A routine in Dual Input's module inside the sim works out the 27 joints in each frame, and each joint follows a variable of its own ([how a figure moves on foot](../how-it-works/how-does-a-figure-move-on-foot.md), and [what a model of our own can do](what-can-a-model-of-our-own-do-in-the-sim.md)).
- **It only freezes its figures.** Our tests also released each object from the sim's own control, with `SimConnect_AIReleaseControl`. SimConnect answered that with an error for a `StaticObject`, though not for GSX's walking people, and the object went where we wrote it all the same.

## Where to check

The runs are in `experiments/areas/avatars/results/`: `p01-avatar-2026-10-02-21-05-51.txt` for the sim's own people, `p02-figures-2026-10-02-21-20-34.txt` for GSX's and the one that followed, `p04-walk-2026-10-02-21-50-46.txt` for walking, `p05-seated-2026-10-02-21-55-07.txt` for sitting, and `p03-cockpit-2026-10-02-21-42-04.txt` for the one that stood in the seat. The p02 run from 21:19:43 and the p04 run from 21:50:18 were false starts. The write-ups are in [the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md), under 2026-10-02.
