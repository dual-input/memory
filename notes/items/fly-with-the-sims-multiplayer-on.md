---
title: Fly with the sim's multiplayer on
about: [figures, sim/avatar]
date: 2026-10-02
type: feature
status: dropped
---

Pilots would leave Microsoft Flight Simulator's own multiplayer on during a shared flight, and so see each other on a walkaround. We left it out because everyone would see the same aircraft more than once.

Each pilot's sim has the aircraft loaded, and multiplayer shows it to everyone else. So each pilot would see their own and a copy of it for each crew member (from our sessions with our fork of FS Copilot, another shared-cockpit app; unverified in Dual Input). Other players nearby would see it twice too, and Dual Input can't hide anything on their PCs (unverified: nobody has looked from a third PC).

**Today, multiplayer has to be off.** It's among the requirements in [the pilots' docs](https://docs.dualinput.app/pilots). Nothing in Dual Input checks it, so a crew who left it on gets no warning, only the extra aircraft. Whether other players would also count in the Traffic tab is [still to try](try-the-rest-of-traffic-and-atc-in-the-sim.md).

Seeing each other outside is now a job for the [figures](../../parts/figures.md), the simple people Dual Input draws where the other pilots are, on foot too. They're off unless a pilot turns them on, [until they look better](turn-the-figures-back-on.md).

## History

- 2026-10-02: Dropped as we chose what goes in the first version, since everyone would see the aircraft more than once.
