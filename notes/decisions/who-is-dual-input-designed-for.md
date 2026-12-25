---
title: Who is Dual Input designed for?
about: [product]
date: 2026-10-02
rests_on: []
---

Friends who fly one aircraft together, in four ways: for fun, to teach, by the book, and as a group. When two of these pull a design in different directions, flying for fun wins, because we build Dual Input for [flying with our own friends](what-is-dual-input-for.md) first.

For example, two friends flying for fun reach for any switch, while a crew flying by the book leaves each side of the cockpit to the pilot who sits there. So Dual Input gives no pilot a side of their own. Anyone can move a control, except the yoke, rudder pedals, and toe brakes, which are always the pilot flying's, and whatever the aircraft's profile, the file that says what syncs in it, [leaves to the pilot flying](https://docs.dualinput.app/pilots/what-syncs#what-the-profile-decides).

## What we've seen, and what we expect

We've seen only one of the problems below ourselves, and it hits every kind of pilot: **a control that doesn't sync,** so the two cockpits differ. It was most of what went wrong when we flew with FS Copilot, the shared-cockpit app we used before. It has happened with Dual Input too: on our first flight with a friend, a heading bug stuck on one PC [turned the aircraft after a handover](../findings/what-made-the-58p-drift-after-a-handover.md).

The rest are problems we expect. We wrote them down on 2026-10-02, before any of Dual Input was built.

## In every session

**The host** starts the session. They may know the aircraft and the sim best, or be using Dual Input for the first time.

- They want their friends in the same flight, without walking them through it.
- A host with experience ends up fixing a friend's setup over voice. A new one doesn't know how to start a session, or how to get their friend into it.

**The joiner** was invited, and may not know what a profile is.

- They want to be flying with their friend within minutes.
- When their PC differs from the host's, such as in the aircraft's version or livery, they can't tell why, or what to change. [The match check](../how-it-works/what-does-the-match-check-compare.md) is there for this: it names what differs before the flight.

## Four ways of flying together

**For fun.** Two friends chat and split the work loosely, and procedures are optional.

- Either one wants to reach for anything, at any time.
- One changes something the other didn't expect, and neither notices until later.

**To teach.** One pilot shows another an aircraft or a procedure.

- The learner wants to fly, and the teacher wants to show them around and step in.
- The teacher can't show which switch they mean, and can't see what the learner is looking at. The learner gets into trouble before the teacher can take the controls. For that last one, it helps that [control passes at once](../how-it-works/how-does-a-pilot-take-control.md), with no need for the other pilot to agree. [The figures](../../parts/figures.md), which show where each pilot looks and reaches, are meant for the other two, and are off by default until they [work better](../projects/better-figures.md).

**By the book.** Two experienced pilots fly full procedures, with callouts and a real split of duties.

- Each wants to work their own side of the cockpit and check the other's.
- A switch that one set from the checklist isn't set on the other's PC, and the crew flies on with two different cockpits.

**As a group.** A crew, and sometimes passengers. Most crews are two, or three with a flight engineer, who has a panel of their own in the iniBuilds L-1011, for example. Older aircraft flew with more: five in the [L-1049 Super Constellation](https://en.wikipedia.org/wiki/Lockheed_L-1049_Super_Constellation). [How many pilots can a crew have?](how-many-pilots-can-a-crew-have.md) has our limit.

- The crew wants what the other three kinds want. Passengers want to be aboard and watch. They could be one friend riding along, or an event that fills an A320 with more than 150 people. An FS Copilot user told us that some groups already fly with passengers (unverified). Dual Input [can't carry any yet](../items/passengers-in-the-cabin.md).
- Each PC more is another setup that can differ from the host's, and another connection that can fail.

## What pilots bring

- **A yoke or stick, and a throttle.** When control passes to a pilot, their own throttle, trim wheel, or flap lever can sit somewhere else than the aircraft's. The aircraft's stays put until they move theirs, and [picking it up smoothly](../items/pick-up-the-levers-as-control-passes.md) is an idea we haven't built.
- **A VR headset.** They can't read anything on the desktop, such as a message on Discord, without taking it off.
- **Home cockpit panels.** These are real switches, tied to the aircraft through a program such as MobiFlight or SPAD.neXt, sometimes a different one for each aircraft. A pilot who flips one expects the other cockpits to follow, as they would after a click. When another pilot clicks that switch in the sim, the real one still shows its old position.
