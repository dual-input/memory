---
title: What holds an object still in a moving aircraft?
about: [sim/objects, figures]
date: 2026-12-20
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, MSFS 2024 1.9.37.0, Cessna C152 Aerial Advertising, FenixA320 CFM SL, Black Square Baron 58P, GSX Pro 4.0.19]
code: [src/features/avatars/routines/src/lib.rs, experiments/areas/avatars/wasm/src/follow.cpp]
---

The sim itself does, when the aircraft's own files attach the object, or when it's one of the few kinds of object the sim carries by a velocity. A program that writes the object's place every frame can't quite do it. From outside the sim, the object stutters. From inside, it keeps its seat, but shakes unless every frame takes the same time.

We asked because of the [figures](../../parts/figures.md), the simple people Dual Input draws where the other pilots are. Each one is an [object](../../parts/sim/objects.md) a program creates in the sim, and it has to stay in its seat while the aircraft flies.

| What moves the object | What it did | Seen in |
| --- | --- | --- |
| Nothing | Stayed over the same ground while the aircraft flew on | C152, about 95 kt |
| A program outside the sim, writing its place every frame | Showed about where it should, but stuttered and lagged | C152, 88 to 97 kt |
| A module inside the sim, writing its place a frame ahead | Kept its seat, and shook when frame times varied | C152 at 62 to 111 kt, Baron 58P at up to 185 kt |
| The sim, by the velocity written to it | Sat within 1mm to about 12mm of the seat, for the four kinds of object that follow one | Baron 58P ([that finding](does-the-sim-move-an-object-by-the-velocity-written-to-it.md)) |
| The sim, as part of the aircraft | Held still for the 11 seconds our test pilot watched | Fenix A320, 218 to 244 kt |

Except for the velocity and the shaking, all of this was measured on 2026-10-03, and the C152 is the Cessna C152 Aerial Advertising.

## Left alone, it stays behind

The sim doesn't carry an object just because it stands in the cabin. We put one of GSX's sets of seated passengers in the flying C152 and wrote nothing to it. GSX is an add-on that brings ground crews and passengers to the sim, and its set has the category `Viewer`, which the sim's documentation lists without explaining. In 20 seconds it moved 0m over the ground, while the aircraft flew on 945m.

## Written from outside the sim

A program outside the sim talks to it through [SimConnect](../../parts/sim/simconnect.md). We had one write a marshaller's wand to a seat in every frame, aimed ahead by 0ms to 300ms to make up for the delay. Our test pilot saw it stutter and lag at every step.

- **No lead steadied it.** Each 33ms of lead only moved the wand about 1.6m forward. From one frame to the next, its place jumped by 0.5m to 0.8m in the middle.
- **What SimConnect reports is late too.** In flight it put the seats' own objects, and the pilot's avatar, about 2.3m behind the aircraft's reference point, where parked they're 0.10m ahead of it. That's about 50ms of flight.
- **Nothing outside can attach one.** We found no SimConnect call and no function for modules that attaches an object to another developer's aircraft (read in the sim's documentation). Each way to attach one is in the aircraft's own files.

## Written from inside the sim

A WASM module is code that runs inside the sim. The sim calls its `Update_StandAlone` once a frame, where it can read the aircraft and write the object. In the C152, our test module wrote the wand in all 301 frames of each 10-second step with no error, and it no longer lagged along the flight path. Both `fsVarsAVarSet`, given the object's ID, and `SimConnect_SetDataOnSimObject` called from the module worked.

It takes two things to land in the seat:

1. **Aim one frame ahead.** What a module writes shows a frame after the aircraft does. With no lead, a seated passenger sat outside, behind the cabin. With one frame of the aircraft's motion added, it was at its seat, and with two, it was ahead of the aircraft, seen through the windshield.
2. **Turn the seat with the whole aircraft,** by its pitch and bank as well as its heading ([how a spot in the aircraft becomes a place on the earth](how-does-a-spot-in-the-aircraft-become-a-place-on-the-earth.md)). Turned by heading alone, the object lagged whenever the aircraft pitched or rolled.

With both, it was good enough to build on:

- **In the C152,** over about three minutes from 111 kt down to 62 kt, with bank up to 32°, our test pilot switched between leads of 0.75 and 1 frame 12 times. Both held the passenger well, and the slight lag that was left felt to them like inertia. In shorter steps, 0.75 had looked best, 1 nearly as good, and 1.25 worse.
- **In the Baron 58P,** a test figure of ours kept the right seat for 19 minutes, parked and then at up to 185 kt over the ground. That was 34,739 writes, led by 1 frame, with no error. Our test pilot said it held its seat and looked good, except that some part of it missed a frame now and then. Nobody found out which part, or why.

### Uneven frames make it shake

The lead is right only if the next frame takes as long as the last. At 160 kt, a millisecond more or less is 8cm. October's runs were at about 30 frames a second, most likely with the frame rate locked, which hid this. With the frame rate free on 2026-12-20, the same module left a person in the Baron 37mm to 50mm from the seat in the middle, and 126mm to 168mm in one frame of 20. [The figures shake in flight](../items/the-figures-shake-in-flight.md) is the item for it.

## Attached by the aircraft's own files

This is how GSX keeps its passengers aboard (read in the files of GSX Pro 4.0.19 and the aircraft):

- **It edits the aircraft's package on the pilot's PC.** It adds a section to `attached_objects.cfg`, the file that lists an aircraft's attachments, and keeps the original beside it as `attached_objects.cfg.gsx`. It also rewrites the package's `layout.json`, the list of its files, to match the new size. We found it in 24 presets, of Fenix, iniBuilds, and PMDG aircraft.
- **What it attaches is a set of seats.** The model is 192 points in the cabin, each with a seated person hung on it through `<ModelAttachments>`. An `L:` variable for each seat shows or hides its person, so a program can still choose who's there.

We switched every passenger on in the Fenix A320. They held still, and no object of theirs was near the aircraft for a program to move. PMDG's 777 attaches its own copilot the same way (read in pmdg-aircraft-77w 2.4.143).

An attached model's animations run on the aircraft ([Model Attachments](https://docs.flightsimulator.com/msfs2024/retail/models-and-textures/modeling/model-attachments/)). So a late write would move a hand late, and not the whole person.

## What Dual Input does

- **On the PC of the pilot flying,** Dual Input places its figures from inside the sim, as above. It freezes each one, and `Figure`, a routine in its module, writes its place led by 1 frame ([how each PC draws the figures](../how-it-works/how-does-each-pc-draw-the-figures.md)). So they should shake as the test did, though nobody has looked at one with the frame rate free since.
- **On a PC that follows,** Dual Input's module places the aircraft too. `Figure` uses that same place with no lead, and both show in the same frame ([how the figures find the aircraft](../how-it-works/how-does-a-following-pc-draw-the-aircraft.md#how-the-figures-find-the-aircraft)).
- **It attaches nothing to an aircraft,** since its own features [don't change another developer's package](../decisions/does-dual-input-ever-change-another-developers-package.md).
- **Next, a figure will be a parachute,** a kind of object the sim carries by a velocity ([why](../decisions/why-will-a-figure-be-a-parachute-carried-by-its-velocity.md)). That isn't built yet.

## Where to check

The write-ups are in [the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md), in the entries of 2026-10-03. The runs are in `experiments/areas/avatars/results/`:

- **Left alone:** `p10-viewer-2026-10-03-05-35-26.txt`.
- **From outside:** `p08-in-flight-2026-10-03-05-11-58.txt` and `p09-lead-2026-10-03-05-18-42.txt`.
- **From inside:** `p12-wasm-2026-10-03-06-29-23.txt`, then the leads in `p13-seat-follow-2026-10-03-06-41-53.txt`, `p14-lead-frames-2026-10-03-06-50-09.txt`, `p15-attitude-2026-10-03-07-03-58.txt`, and `p16-ab-lead-2026-10-03-07-07-05.txt`, and the Baron in `p25-figure-hands-2026-10-03-15-04-36.txt`.
- **Attached:** `p11-fenix-attached-2026-10-03-06-12-41.txt`.

## History

- 2026-12-20: The answer was that a module's writes, led by 0.75 to 1 frame, held an object in its seat well enough to build on. That was seen at about 30 frames a second, most likely locked, and with the frame rate free the same way shook by centimeters.
