---
title: Can our figures be made of the sim's own people?
about: [figures]
date: 2026-12-20
evidence: measured
seen_on: [MSFS 2024 1.9.37.0]
---

Most likely. A package of ours can put a person together from the faces, hair, clothes, and movements the sim already has, by naming their files, and that person stands, walks, and gestures in the sim. Two things a figure needs are untried: posing the arms and fingers from our own values, and giving a figure its looks while the sim runs.

Today's [figures](../../parts/figures.md) are balls and sticks. In October we found that the sim's own people stay invisible when a program creates them (`record/areas/avatars/log.md`, under 2026-10-02), since what a program gets is the skeleton alone. The way around it is a model of our own that names the skeleton and each part by its path in the sim's packages, which the sim then merges into one person. Nothing of the sim's models is copied.

## What has been seen

Another project of ours, which isn't public, did this on 2026-12-20 with eight people on the ramp beside an aircraft:

- **They look like the sim's own,** since they are: 214 heads, 87 hairstyles, and several hundred pieces of clothing to choose from.
- **They cost about 1ms a frame for nine of them,** 4m to 6m away: 63 to 66 frames a second, against 66 to 69 with nobody there.
- **They move by the sim's own animations,** picked by a variable of ours or by how fast they go. The sim finds an animation by its name in the file, so one declared under another name doesn't play, and nothing says so.
- **A wrong path hides the whole person,** with no error.
- **A hairstyle's color** can't be set from outside. That took a changed copy of the hair's short description, made on the PC itself, with the shape and textures still the sim's.

## What crashed the sim

Their first try at moving one bone, the jaw, from a variable crashed the sim as the flight began, four loads out of four. Two causes are likely, and both are avoided now: an animation file made from nothing, where a changed copy of one of the sim's own works, and people brought in while the flight was still loading. With both avoided, the sim ran for 41 minutes with all eight out. That's one good load.

## The skeleton

It has 54 bones, with a shoulder, an upper arm, a forearm, and a hand on each side, and three joints and a tip in each finger and thumb (read in the sim's animation files). So it can make any grip a hand can.

The sim also has a way of its own to reach with an arm: an aircraft can name a spot on its yoke or stick for each of the pilot's hands, in `[IKCHAINS]` of its `aircraft.cfg` ([documented](https://docs.flightsimulator.com/msfs2024/retail/content-configuration/cfg-files/aircraft.cfg/)), and the sim's flight instructor has arms set up for it (read in the sim's character files). We found no way to aim it at a spot of our choosing, so we'd work out the shoulder and elbow ourselves.

## What a real arm changes

Our stick arms get as long as they need to. A real one doesn't, so a figure has to lean, and some switches stay out of reach. There it could stretch as far as it goes and point, which the user thinks is probably fine.
