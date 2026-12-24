---
name: The pilot's avatar
also: [avatar, CharacterSim, walkaround, on foot, IS AVATAR, SIMCONNECT_OBJECT_ID_USER_AVATAR, FS_OBJECT_ID_USER_AVATAR, Customize Identity, outfit, uniform, ProceduralPart, part.cfg]
date: 2026-12-20
---

The avatar is the character the sim keeps for a pilot, in their seat or on foot. On a walkaround the pilot moves as it, and they choose how it looks in the sim's Customize Identity menu.

It isn't the figure Dual Input draws for each pilot, so that a crew can see each other. Those are the [figures](../figures.md), though Dual Input's code calls that feature `avatars`.

## What a program can do with it

- [What does the sim report of the pilot's avatar?](../../notes/findings/what-does-the-sim-report-of-the-pilots-avatar.md) Where it stands and which way its body faces, and whether the pilot is on foot at all.
- [Can a program move a pilot who is on foot?](../../notes/findings/can-a-program-move-a-pilot-who-is-on-foot.md) Yes, to another spot, and it can hold them still.
- [What gets an event sent to object 0?](../../notes/findings/what-gets-an-event-sent-to-object-0.md) The avatar, while the pilot is on foot, and not the aircraft.

Where the pilot looks isn't the avatar's to tell. That's [the camera](camera.md). While the pilot is seated, the avatar sits on one of the sim's [seat objects](seats.md).

## How it looks

The sim puts it together from parts: a head, hair, clothes, shoes.

- [Can we tell what a pilot's own avatar looks like?](../../notes/findings/can-we-tell-what-a-pilots-own-avatar-looks-like.md) Yes, on Steam, from the sim's saved profile.
- [What hides the sim's own avatar?](../../notes/findings/what-hides-the-sims-own-avatar.md) An outfit with a model too small to see.
- [How does a pilot hide the sim's own avatar?](../../notes/how-it-works/how-does-a-pilot-hide-the-sims-own-avatar.md) With the outfit Dual Input ships, picked once in the menu.

## What Dual Input does with it

- **It stands the figure of a pilot on foot where their avatar is:** [How does a figure move on foot?](../../notes/how-it-works/how-does-a-figure-move-on-foot.md)
- **It moves the avatar once,** along with the aircraft, when a pilot enters a flight and their aircraft is turned to match the pilot flying's: [Where does a joiner's aircraft go as they enter the flight?](../../notes/how-it-works/where-does-a-joiners-aircraft-go-as-they-enter-the-flight.md)
- **It keeps its [freeze](freezing.md) off the avatar,** so a pilot on foot can walk while their aircraft is held.

The other notes on how the sim behaves are under [the sim](../sim.md).
