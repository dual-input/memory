---
title: What do the figures do when a PC can't read the aircraft's model?
about: [figures/aircraft-model]
date: 2026-12-06
code: [src/features/avatars/core/src/lib.rs, src/features/avatars/core/src/seats.rs, src/engines/aircraft-model/src/build.rs, src/features/avatars/efb/part.tsx]
---

They still sit, look around, walk, and reach for a control moved by hardware or a key, but that PC's pilot brings no hand by clicking, and on that PC no figure's hand holds a yoke. The pilot sees why in the Figures tab of Dual Input's app, and the crew sees it before the flight, in the match check. An aircraft the sim streams is the exception: there, nobody is told.

For a hand to go where a pilot clicks, their PC reads the aircraft's 3D model from its files and builds [the aircraft model](../../parts/figures/aircraft-model.md), its own copy of it, at each profile's load. The core, Dual Input's main program, builds it in a job of its own, and it fails when a file it needs isn't there or can't be read.

## Which aircraft

- **Encrypted Marketplace aircraft.** The iniBuilds A380 and the Phenom 300E, both from the Marketplace, ship their files as `.fsc`, which we can't read, so not even their `aircraft.cfg` is on disk (read in their packages on 2026-10-04, and for the A380 [again on 2026-11-04](../findings/what-are-an-aircrafts-model-files-made-of.md#aircraft-that-arent-like-this)), so the A380's job fails at once. Whether a Marketplace copy of an aircraft we can read elsewhere, such as the Baron 58P, is encrypted too is unverified. The Community packages we read keep their models as uncompressed glTF files, in vertex layouts of the sim's own that our readers take, as the research of 2026-10-17 found for the 58P and A2A's Comanche (`experiments/areas/avatars/results/2026-10-17-aircraft-model-research.txt`).
- **Modular aircraft whose cockpit is an attachment,** such as the iniBuilds A350 and Synaptic's A220. In the A350, the model its files name for the cockpit is an empty helper, and each preset attaches the real one in its `attached_objects.cfg` ([read in the A350's package](../findings/what-are-an-aircrafts-model-files-made-of.md#aircraft-that-arent-like-this) on 2026-11-04). The A220 is modular the same way, though we read only the A350's files. The aircraft model reads no attachments, so it finds nothing to cast into. A cockpit with no triangles counts as a model that PC can't read (`build` in `src/engines/aircraft-model/src/build.rs`).
- **Others whose files the job can't follow.** The PMDG 777-300ER's job failed on 2026-11-04, for a reason we haven't looked into.
- **Aircraft the sim streams,** such as the C172 in our flights of 2026-12-05. A streamed copy keeps no package folder on the PC, and the core starts the model's job only once the aircraft has one (`start_model` in `src/features/avatars/core/src/lib.rs`), so the job never runs, and so never fails. The figures do all that's below except tell anyone (found from two PCs' recordings in a streamed C172 on 2026-12-05: [how well a figure on foot keeps to its pilot](../findings/how-well-does-a-figure-on-foot-keep-to-its-pilot.md#when-the-pilot-sits-back-down)).

## What still works, and what doesn't

On the PC that can't read the model:

- **A click brings no hand,** since there's no model to cast the click into.
- **No hand holds a yoke.** A hand on a yoke, or a thumb on one of its buttons, is placed by that PC's own copy of the yoke, so with none it draws at rest, for every figure that PC draws. That pilot's own figure holds no yoke even when they're the pilot flying, since their core finds no yoke to put it on. The one exception is another PC, one that can read the model, while it has lost touch with the crew: it rests every figure itself, and puts the pilot flying's on the yoke of its own copy ([What does a figure show when its pilot can't be reached?](what-does-a-figure-show-when-its-pilot-cant-be-reached.md)).
- **Seats, heads, and walking work,** with one change: the camera counts as inside the aircraft while it's within the box around every seat's eye grown by 1m, in place of the box around the cockpit's model (`camera_inside` in `lib.rs`). [Where does a pilot's figure sit or stand?](where-does-a-pilots-figure-sit-or-stand.md) has the rest.
- **A control moved by hardware or a key still brings the hand,** to the spot the profile's `location` gives for it, since that needs no model ([How does a profile place the figures?](how-does-a-profile-place-the-figures.md)). Which hand reaches goes by the seat's hip, where with a model it goes by the yoke's wheel.

The crew's other PCs draw as usual, that pilot's figure included: it sits, looks, and reaches for located controls on their screens, just never for a click.

## What the pilot and the crew are told

- **The pilot**, at the top of the Figures tab: "Pointing and clicking won't work in this aircraft as Dual Input can't read its model files (Marketplace aircraft)", with a link to learn more. It's a note on the tab and not a notification, since it would come back on every flight in that aircraft. One note shows at a time, and a profile with no seats takes its place, since that takes more away (`note` in `lib.rs`).
- **The crew**, in the match check, which compares the crew's copies of the aircraft before the flight: "Figures won't be able to interact with the cockpit", or "Some figures won't be able to interact with the cockpit" when only part of the crew can't read the model (`compare` in `lib.rs`). It's at the level `info`, below a warning, since it states a limit rather than something gone wrong, and it names no one, since a crew of ten would fill the line.

A streamed aircraft shows neither, since its job never fails.

## With a profile that has no seats

With no model and no seats, there's no box to tell inside from outside, so every camera in the aircraft counts as inside (`inside_seats` in `seats.rs`). With no seats to take, that PC's pilot is a head at their camera whenever they're in the aircraft, in an outside view too, which is a known limit. A pilot back from a walkaround becomes a head again as they sit down. Alone at the sim in a streamed C172, whose profile gives no seats, the user walked around during preflight and sat back down, and no figure stood in front of their camera, in the cockpit or in a chase view ([seen on 2026-12-06](../findings/how-well-does-a-figure-on-foot-keep-to-its-pilot.md#when-the-pilot-sits-back-down)). What the crew member's PC shows then is still to check, in [Go over the figures in the sim](../items/go-over-the-figures-in-the-sim.md).

## History

- 2026-12-06: With no model and no seats, no camera counted as inside, so a pilot back from a walkaround stayed a figure on foot for the rest of the flight, standing where the sim had left their avatar and moving with the aircraft. In the streamed C172 on 2026-12-05, the user's own figure stood 1.8m ahead of their eye, and the crew member's 16.4m off the aircraft's right side, where preflight's freeze had held their avatar.
- 2026-11-04: A cockpit with no triangles counted as a model that was read, so in the A350 and the A220 no click brought a hand, and nothing said why.
- 2026-10-31: The pilot was told by a notification, which became the note at the top of the Figures tab.
- 2026-10-25: The crew wasn't told. The match check gained its `info` level for this item, so a pilot learns before the flight why their clicks bring no hand. Before 2026-10-17, our first design for the figures turned them off for the whole crew when one pilot's copy lacked a model.
