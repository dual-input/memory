---
title: Can our figures be made of the sim's own people?
about: [figures]
date: 2026-12-20
evidence: measured
seen_on: [MSFS 2024 1.9.37.0]
---

By what we've tried so far, yes. A package of ours can put a person together from the faces, hair, clothes, and movements the sim already has, by naming their files. Moved by numbers of ours, that person sat in the Baron 58P's right seat and reached for its controls, with a fingertip about 1cm from where we meant it. One person can also be turned into another while the sim runs, clothes and all. We've only seen this in still pictures of one parked aircraft, so how it looks moving, and what it costs the frame rate, are open.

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

The fingers straightened where they should have curled, since we turned them about the wrong axis. They curl about the one that runs across the hand, which the next test used.

The sheets of every pose are `p56-real-avatar-2026-12-20-14-36-22-sheet.jpg` and `-14-36-45-sheet.jpg`, in `experiments/areas/avatars/results/`. They were judged by eye against where the hand should be, which `check.mjs` works out, and not measured.

## Changing who someone is while the sim runs

It works. A person is in our package as someone, and just before the sim first needs them, we write another person's description over the file, filled up to the same size. The other person shows up.

The textures take one more thing. The sim reads the list of folders to look for them in early, so a list changed along with the description comes too late: the face and hair were right, and the clothes a pink checkerboard, the sim's sign for a missing texture. With every folder of every person named in the list from the start, and only the description changed, she was fully dressed (both seen on 2026-12-20, in p56 and p58, with 31 folders in the list).

A list for everyone may not give everyone their own colors, since folders such as `texture.Blue` and `texture.Black` hold different versions of the same files and the first one named wins. We haven't looked into that, or into changing the same person a second time.

## In a cockpit

On 2026-12-20, one of them sat in the right seat of a parked Baron 58P, where our profile puts it, held the yoke, and then pressed an autopilot button, took a radio knob, reached for the ELT switch, held the throttle, and took the gear lever (`experiments/areas/avatars/p58-avatar-in-cockpit/`). In the pictures it reads as a person doing it: the palm faces down, the elbow bends, the eyes follow the hand, and the knees fit under the panel.

- **Eleven bones move,** each from one animation that holds every turn it can take about two axes: the lower and upper back, the head, and the shoulder, upper arm, forearm, and hand on each side. Together they're 167,000 frames, about 3 MB. Each hand also has an animation with four grips: at rest, pointing, pinching, and holding.
- **The back leans less than we feared.** The shoulders and the upper back share the work, so none of the five reaches took more than 8° forward and 10° to the side.
- **The fingertip was about 1cm low** on the ELT switch, the one close-up where nothing hid it, measured in the picture against where the sums put it (`p58-avatar-in-cockpit-2026-12-20-15-14-26-elt.jpg` in `experiments/areas/avatars/results/`).
- **Do the sums in the sim's own skeleton.** The bones in an animation file stand where the skeleton's do, but are turned differently: 8° at the wrist and 96° at the thumb. With the animation file's, the hand came out a few centimeters off.

## What crashed the sim

Their first try at moving one bone, the jaw, from a variable crashed the sim as the flight began, four loads out of four. Two causes are likely, and both are avoided now: an animation file made from nothing, where a changed copy of one of the sim's own works, and people brought in while the flight was still loading. With both avoided, the sim ran for 41 minutes with all eight out. That's one good load.

## The skeleton

It has 54 bones, with a shoulder, an upper arm, a forearm, and a hand on each side, and three joints and a tip in each finger and thumb (read in the sim's animation files). So it can make any grip a hand can.

The sim also has a way of its own to reach with an arm: an aircraft can name a spot on its yoke or stick for each of the pilot's hands, in `[IKCHAINS]` of its `aircraft.cfg` ([documented](https://docs.flightsimulator.com/msfs2024/retail/content-configuration/cfg-files/aircraft.cfg/)), and the sim's flight instructor has arms set up for it (read in the sim's character files). We found no way to aim it at a spot of our choosing, so we'd work out the shoulder and elbow ourselves.

## What a real arm changes

Our stick arms get as long as they need to. A real one doesn't, so a figure has to lean, and some switches stay out of reach. There it could stretch as far as it goes and point, which the user thinks is probably fine.
