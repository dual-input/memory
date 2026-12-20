---
title: Can our figures be made of the sim's own people?
about: [figures]
date: 2026-12-20
evidence: measured
seen_on: [MSFS 2024 1.9.37.0]
---

By what we've tried so far, yes. A package of ours can put a person together from the faces, hair, clothes, and movements the sim already has, by naming their files. Their arm, elbow, and fingers then move to numbers of ours, and one person can be turned into another while the sim runs. Nobody has seen one in a cockpit yet, sitting and reaching for a switch, and a person changed that way still lacks the textures of their clothes.

Today's [figures](../../parts/figures.md) are balls and sticks. In October we found that the sim's own people stay invisible when a program creates them (`record/areas/avatars/log.md`, under 2026-10-02), since what a program gets is the skeleton alone. The way around it is a model of our own that names the skeleton and each part by its path in the sim's packages, which the sim then merges into one person. Nothing of the sim's models is copied.

## What has been seen

Another project of ours, which isn't public, did this on 2026-12-20 with eight people on the ramp beside an aircraft:

- **They look like the sim's own,** since they are: 214 heads, 87 hairstyles, and several hundred pieces of clothing to choose from.
- **They cost about 1ms a frame for nine of them,** 4m to 6m away: 63 to 66 frames a second, against 66 to 69 with nobody there.
- **They move by the sim's own animations,** picked by a variable of ours or by how fast they go. The sim finds an animation by its name in the file, so one declared under another name doesn't play, and nothing says so.
- **A wrong path hides the whole person,** with no error.
- **A hairstyle's color** can't be set from outside. That took a changed copy of the hair's short description, made on the PC itself, with the shape and textures still the sim's.

## Moving an arm by our own numbers

On 2026-12-20, seven copies of one person stood beside a parked Baron 58P, each with its right arm moved in a different way by the same numbers (`experiments/areas/avatars/p56-real-avatar/`). The sim took all seven, three times over, with no error and no crash.

An elbow and fingers turn one way, and one animation each, played to the frame a number gives, moves them, as it moves our stick figure's joints. An upper arm turns several ways at once, and that's where the ways differ:

| How the upper arm is given its turns | What it did |
| --- | --- |
| One animation that holds every direction, 181 by 181 of them a degree apart, and a number that picks the frame | It went where it should, in both directions at once |
| Three animations, one for each axis | The sim mixes them rather than adding them up, so each turn comes out much too small |
| Three layers of the sim's own animation graph | The same |
| Two more joints of ours above the arm, in our own copy of the skeleton | The person showed, and the joints did nothing |

So the first way works, and it can carry any bone that turns two ways. Our own copy of the skeleton also works in place of the sim's, as long as it adds no joints.

The fingers straightened where they should have curled, since we turned them the wrong way round.

The sheets of every pose are `p56-real-avatar-2026-12-20-14-36-22-sheet.jpg` and `-14-36-45-sheet.jpg`, in `experiments/areas/avatars/results/`. They were judged by eye against where the hand should be, which `check.mjs` works out, and not measured.

## Changing who someone is while the sim runs

It works, in part. One of the seven was in the package as one person, and just before the sim first needed it, we wrote another person's description over the files, filled up to the same size. The other person showed up, face and hair right, and her clothes a pink checkerboard, the sim's sign for a missing texture, with gaps where their reflective stripes should be.

The likely reason is that the sim had already read the list of folders to look for textures in, which still named the first person's. If so, a list that names every folder from the start would do, and wouldn't need changing. That's untested.

## What crashed the sim

Their first try at moving one bone, the jaw, from a variable crashed the sim as the flight began, four loads out of four. Two causes are likely, and both are avoided now: an animation file made from nothing, where a changed copy of one of the sim's own works, and people brought in while the flight was still loading. With both avoided, the sim ran for 41 minutes with all eight out. That's one good load.

## The skeleton

It has 54 bones, with a shoulder, an upper arm, a forearm, and a hand on each side, and three joints and a tip in each finger and thumb (read in the sim's animation files). So it can make any grip a hand can.

The sim also has a way of its own to reach with an arm: an aircraft can name a spot on its yoke or stick for each of the pilot's hands, in `[IKCHAINS]` of its `aircraft.cfg` ([documented](https://docs.flightsimulator.com/msfs2024/retail/content-configuration/cfg-files/aircraft.cfg/)), and the sim's flight instructor has arms set up for it (read in the sim's character files). We found no way to aim it at a spot of our choosing, so we'd work out the shoulder and elbow ourselves.

## What a real arm changes

Our stick arms get as long as they need to. A real one doesn't, so a figure has to lean, and some switches stay out of reach. There it could stretch as far as it goes and point, which the user thinks is probably fine.
