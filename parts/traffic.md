---
name: Traffic
also: [AI traffic, AI aircraft, traffic sync, shared traffic, traffic host, copy, stand-in, traffic pack, FSLTL, fsltl-traffic-base, BeyondATC, injector, tug, object-mirror, gate, playout, Traffic routine, ASO_Pushback_]
date: 2026-12-24
code: [src/features/traffic, src/engines/object-mirror]
replaces: [record/areas/traffic-atc/01-traffic-and-atc.md, record/areas/traffic-atc/log.md]
---

Traffic is the part of Dual Input that lets everyone in a session see the same AI traffic, the other aircraft around them that the sim or an add-on flies. One pilot shares the traffic in their sim, and every other pilot's sim shows a copy of each aircraft.

The pilot who shares is the traffic host. It can be any pilot in the session, whether they're flying or not. Their PC reads the aircraft in their sim twice a second and sends what changed. Every other PC creates the same aircraft in its own sim, freezes them so the sim doesn't move them, and draws them along the path it receives, a second behind.

What a pilot has to do for it is in the docs: [Sharing AI traffic](https://docs.dualinput.app/pilots/sharing-ai-traffic).

## Start here

- [How does a pilot become the traffic or ATC host?](../notes/how-it-works/how-does-a-pilot-become-the-traffic-or-atc-host.md) By a switch, and what makes them lose the role.
- [How does one pilot's traffic reach the others?](../notes/how-it-works/how-does-one-pilots-traffic-reach-the-others.md) The sharing pilot's side: what's read, and what's worth sending.
- [How does a PC show another pilot's traffic?](../notes/how-it-works/how-does-a-pc-show-another-pilots-traffic.md) Every other pilot's side: how a copy is made, moved, and removed, and what copies can't do.
- [What do the Traffic and ATC audio tabs show?](../notes/decisions/what-do-the-traffic-and-atc-audio-tabs-show.md) What pilots see of it, warnings included.

## Why it's this way

- [Which of a sim's traffic is shared?](../notes/decisions/which-of-a-sims-traffic-is-shared.md) Every AI aircraft and helicopter the sim can list, up to 500 objects, but of the vehicles on the ground only the sim's own pushback tugs.
- [Why is shared traffic drawn a second behind?](../notes/decisions/why-is-shared-traffic-drawn-a-second-behind.md) And why our module inside the sim moves each copy every frame.
- [Why are traffic and ATC audio two roles?](../notes/decisions/why-are-traffic-and-atc-audio-two-roles.md)

## What we measured

- [Do traffic copies move smoothly?](../notes/findings/do-traffic-copies-move-smoothly.md)
- [What does shared traffic cost?](../notes/findings/what-does-shared-traffic-cost.md)
- [What do an AI aircraft's lights and flaps read?](../notes/findings/what-do-an-ai-aircrafts-lights-and-flaps-read.md)
- [Which ground objects stand around a busy airport?](../notes/findings/which-ground-objects-stand-around-a-busy-airport.md)
- [What happens when a program creates an aircraft the sim lacks?](../notes/findings/what-happens-when-a-program-creates-an-aircraft-the-sim-lacks.md)

## Its pieces in the code

- **The core's crate**, `src/features/traffic/core`, runs in the core, the Dual Input program on each pilot's PC. `host.rs` is the sharing side, and `receive.rs` every other pilot's.
- **`Traffic`**, in `src/features/traffic/routines`, is the routine in Dual Input's module inside the sim that moves the copies each frame.
- **`object-mirror`**, in `src/engines/object-mirror`, holds the two pieces that know nothing of aircraft: the gate, which picks the readings worth sending, and the playout, which works out where a copy belongs at a given moment.
- **The Traffic tab** is in `src/features/traffic/efb`.
- **The tests with whole cores** are in `tools/bench/scenarios/traffic.ts`, run with `node tools/bench.ts traffic`.

## Around it

- [ATC audio](atc-audio.md) shares the sound of one pilot's air traffic control app, with a switch of its own.
- [Objects](sim/objects.md) are what the sim calls the things a program can add to its world, copies among them, and [freezing](sim/freezing.md) is what keeps the sim from moving one.
- [What channels carry a session?](../notes/how-it-works/what-channels-carry-a-session.md) has traffic's two.

We first built traffic in our fork of FS Copilot, another developer's shared-cockpit app. Dual Input's version is new code that carries over what we measured there.
