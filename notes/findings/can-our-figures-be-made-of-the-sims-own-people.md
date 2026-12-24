---
title: Can our figures be made of the sim's own people?
about: [figures]
date: 2026-12-20
evidence: measured
seen_on: [MSFS 2024 1.9.37.0]
---

By what we've tried so far, yes. A package of ours can put a person together from the faces, hair, clothes, and movements the sim already has, by naming their files. Moved by numbers of ours, that person sat in the Baron 58P's right seat and reached for its controls, with a fingertip about 1cm from where we meant it. Reaching for whatever a pilot in the other seat clicked, they moved well, and cost too little to show in the frame rate. One person can also be turned into another while the sim runs, clothes and all. And it works with [a pilot's own avatar](can-we-tell-what-a-pilots-own-avatar-looks-like.md#from-the-list-to-a-person), read from what the sim saved. [In flight](#in-flight) they stay in the seat, but shake too much to be used unless the frame rate is locked. All of this was with one person in one aircraft.

Today's [figures](../../parts/figures.md) are balls and sticks. In October [we found](which-people-can-a-program-show-and-walk.md#who-shows) that the sim's own people stay invisible when a program creates them, since what a program gets is the skeleton alone. The way around it is a model of our own that names the skeleton and each part by its path in the sim's packages, which the sim then merges into one person. Nothing of the sim's models is copied.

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

A list for everyone gives people each other's looks, though. Folders such as the arms' five skin tones hold different versions of the same files, and the first one named wins. With all 282 texture folders of the sim's avatars in the list, two avatars both came out with somebody else's skin on their face, and one with the wrong cloth on the sleeves (seen on 2026-12-20, `p59-live-avatar-2026-12-20-16-55-02` and `-16-55-46`).

### Give each texture its full path

This needs no list, and it's the way to do it. Each of the sim's parts says `UseOnlyFilenameForImageURI` in its short description, so its textures are looked up by name alone. In a copy of the description, we turn that off and give each texture the path it's at. With every part a copy like that, and no folder listed at all, the same two avatars came out right: skin, eyes, hair, and clothes (seen on 2026-12-20, `p59-live-avatar-2026-12-20-16-54-42` and `-16-55-26`).

So this is how an avatar can arrive in the middle of a flight (`experiments/areas/avatars/p58-avatar-in-cockpit/guest.mjs`):

1. The package ships empty people, each with a description and room for 12 parts of 256 KB, about 3 MB a person. The biggest part of the sim's, a head, takes 138 KB.
2. The avatar arrives as [the list the sim saved](can-we-tell-what-a-pilots-own-avatar-looks-like.md), 746 and 866 bytes for these two.
3. Each part is found in the sim's files, copied with its colors and its textures' paths, and written over the empty ones at the same size. Then the person is brought in.

Finding the parts took 11 seconds, one file at a time through the sim's debugger. It only asks for files any page of the sim can read, so a page of ours could likely do it without the debugger, and several at once. Writing them takes a few milliseconds.

We haven't tried changing the same person a second time, so for now an empty one can be filled once for each start of the sim.

The same trick tries out a fix without restarting the sim: a package that ships a spare person can have the fixed description written over it, as long as the sim hadn't needed that one yet. That's how the [face](#put-the-head-in-before-any-animation) was fixed.

## In a cockpit

On 2026-12-20, one of them sat in the right seat of a parked Baron 58P, where our profile puts it, held the yoke, and then pressed an autopilot button, took a radio knob, reached for the ELT switch, held the throttle, and took the gear lever (`experiments/areas/avatars/p58-avatar-in-cockpit/`). In the pictures it reads as a person doing it: the palm faces down, the elbow bends, the eyes follow the hand, and the knees fit under the panel.

- **Eleven bones move,** each from one animation that holds every turn it can take about two axes: the lower and upper back, the head, and the shoulder, upper arm, forearm, and hand on each side. Together they're 167,000 frames, about 3 MB. Each hand also has an animation with four grips: at rest, pointing, pinching, and holding.
- **The back leans less than we feared.** The shoulders and the upper back share the work, so none of the five reaches took more than 8° forward and 10° to the side.
- **The fingertip was about 1cm low** on the ELT switch, the one close-up where nothing hid it, measured in the picture against where the sums put it (`p58-avatar-in-cockpit-2026-12-20-15-14-26-elt.jpg` in `experiments/areas/avatars/results/`).
- **Do the sums in the sim's own skeleton.** The bones in an animation file stand where the skeleton's do, but are turned differently: 8° at the wrist and 96° at the thumb. With the animation file's, the hand came out a few centimeters off.

## Moving, with a pilot watching

Later that day our test pilot sat in the Baron's left seat, parked, and clicked 95 times, while the person in the right seat reached for each click (`experiments/areas/avatars/p59-live-avatar.mjs`, results `p59-live-avatar-2026-12-20-15-51-27`). What they said:

- **The hand goes to what was clicked,** at least as well as today's figures' hands do.
- **It moves from control to control very nicely,** and the small movements, breathing among them, make it look more real.
- **It got there too late,** well after the switch had moved. Each reach took about 150ms to work out, and then the hand took about half a second. Now the hand sets off on a quick first answer, about 30ms after the click, and the full one corrects it on the way when it's plainly better, which was 3% of 178 controls in a check off the sim. With a fast reach as well, it was at six controls 0.18 to 0.24 seconds after each click (`p59-live-avatar-2026-12-20-16-09-05`), which our test pilot found too fast. About 0.4 seconds for a control at arm's length, and 0.3 for a near one, looked right to them (`p59-tune.json`).
- **The face was broken,** which the next section explains.

**The frame rate** didn't show them. Three runs compared nobody there with the same person sitting still and reaching, twice each, at 59 to 64 frames a second. Sitting still came out between 0.4ms a frame slower and 0.2ms faster, and reaching between level and 0.2ms faster, while the runs with nobody there differed by up to 0.8ms between one and the next. So one person costs less than these runs can tell. A fourth run, with a pilot's own avatar, was the steadiest, at 57 frames a second throughout: no slower sitting still or reaching, to within 0.1ms a frame (`p59-live-avatar-2026-12-20-16-38-04`).

## In flight

They stay in the seat, and shake ahead and back. On 2026-12-20 a pilot's own avatar sat in the Baron 58P's right seat, held by the module of October's tests (`crosscheck-p12-follow`), the same way [today's figures](../how-it-works/how-does-each-pc-draw-the-figures.md) are held. The Baron was put in the air with nobody at the controls, for a few seconds at a time, between 110 and 165 kt, in climbs and turns up to 1.6g.

- **The place is right on average, and no write failed.** They were about 5cm from the seat in the middle, and 17cm in one frame of 20, almost all of it along the way the aircraft flies: 10cm ahead and back, 7mm up and down, and 1mm sideways.
- **The cause is uneven frame times.** What the module writes shows a frame later, so it aims a frame ahead, as if the next frame took as long as the last. At 160 kt, one that's 1ms longer or shorter is 8cm. Each error was followed by one the other way, at a correlation of -0.51 over 619 frames, and frame times that vary by chance give -0.5.
- **The hips can't make up for it.** The module knows the error in the frame that shows it, so we had the hips slide back by that much. Parked, pushed 20cm too far ahead, that put them right. In flight the shake in pictures went from 33 pixels to 52, about 1.6 times as much. That's close to the 1.7 times a pose that also shows a frame late would give, so that's most likely why (ten pictures each way).
- **Aiming with the average of the last few frames** would take off about 15%, worked out from the same 619 frames.
- **As an aircraft, a hot air balloon, or an airship, the sim carries them by the aircraft's velocity** in place of the aim, and they sit within 1mm of the seat, but they count as traffic, and the sim's own traffic displays show them. As a parachute they aren't traffic, but they shiver by a millimeter or two, and as any of 12 other kinds of object the sim doesn't carry them ([what the sim does with a velocity](does-the-sim-move-an-object-by-the-velocity-written-to-it.md)).

What held still in October was [a model attached through the aircraft's own files](what-holds-an-object-still-in-a-moving-aircraft.md#attached-by-the-aircrafts-own-files), which the sim draws along with the aircraft. That means changing the aircraft's package, and nobody has tried it with one of these people.

**With the frame rate free, it can't be used like this,** said our test pilot, who then flew the Baron with their avatar beside them at about 160 kt. With the sim locked to 30 frames a second, everything went stable, but for a dropped frame now and then. The module read them about 26mm from the seat with the lock on, and 120mm with it off at about 75 frames a second, in the middle. [The figures shake in flight unless the frame rate is locked](../items/the-figures-shake-in-flight.md) is the item for it, since today's figures are held the same way.

The runs are `p59-live-avatar-2026-12-20-17-28-04` and `-17-45-31`, and the pilot's is `-17-48-25`, and `p58-avatar-in-cockpit/shake.ps1` measures the pictures.

## Put the head in before any animation

Each animation file of the sim's holds a whole face, and so does our copy of one. A head has a face of its own, with the jaw, eyes, and lips where that head needs them. Merged before the head, our file's generic face seems to win: in our first runs the mouth tore open along the cheek and the eyes sat wrong. 257 of the 259 bones that one head shares with the file are more than 1mm apart in the two, half of them by about 9mm or more, and one by 2.6cm (read in the sim's files). With the head merged first and nothing else changed, the same face was whole (seen on 2026-12-20, p59), and the arms still landed where they should.

The runs before that had the fault too, from p56 on, and we missed it in their small pictures.

## What crashed the sim

Their first try at moving one bone, the jaw, from a variable crashed the sim as the flight began, four loads out of four. Two causes are likely, and both are avoided now: an animation file made from nothing, where a changed copy of one of the sim's own works, and people brought in while the flight was still loading. With both avoided, the sim ran for 41 minutes with all eight out. That's one good load.

## The skeleton

It has 54 bones, with a shoulder, an upper arm, a forearm, and a hand on each side, and three joints and a tip in each finger and thumb (read in the sim's animation files). So it can make any grip a hand can.

The sim also has a way of its own to reach with an arm: an aircraft can name a spot on its yoke or stick for each of the pilot's hands, in `[IKCHAINS]` of its `aircraft.cfg` ([documented](https://docs.flightsimulator.com/msfs2024/retail/content-configuration/cfg-files/aircraft.cfg/)), and the sim's flight instructor has arms set up for it (read in the sim's character files). We found no way to aim it at a spot of our choosing, so we'd work out the shoulder and elbow ourselves.

## What a real arm changes

Our stick arms get as long as they need to. A real one doesn't, so a figure has to lean, and some switches stay out of reach. There it could stretch as far as it goes and point, which the user thinks is probably fine.
