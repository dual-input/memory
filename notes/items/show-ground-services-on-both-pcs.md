---
title: Show ground services on both PCs
about: [traffic]
date: 2026-12-25
type: feature
status: later
needs: [sim]
code: [src/features/traffic/core/src/host.rs, src/engines/object-mirror, src/apps/core-helper/src/audio/capture.rs]
---

Pushback, jetways, the fuel truck, and the ground crew would show on every crew member's PC, so both pilots see the pushback they asked for. Today they show only in the sim of the pilot who called them, and on the other screens [the aircraft rolls back by itself](../how-it-works/how-does-a-pc-show-another-pilots-traffic.md#known-limits).

Ground services come from two places, and each needs its own way:

- **The sim's own** start from key events, the sim's named commands, such as `K:TOGGLE_JETWAY` and `K:TOGGLE_PUSHBACK`. They're the same on every aircraft, so they belong in Dual Input's own code.
- **GSX's.** GSX is an add-on for ground services, with vehicles and people of its own and variables named `L:FSDT_GSX_…`. Since it's a single product, its part would be a plugin, code of ours for one aircraft or add-on. [No plugin is built yet](../decisions/why-does-v1-build-no-plugins.md), so that design comes first.

The iniBuilds A350's tablet uses both (read in its version 1.2.6, `ini-efb-a350.js`).

## What a crew does until then

Whoever wants the pushback takes control first, then asks for it and flies it. On the other PCs the aircraft is frozen and follows theirs, so we expect a pushback asked for there to move nothing. Nobody has checked: asking for one while another pilot flies would settle it.

The others see the tug only if that pilot also [shares their traffic](../how-it-works/how-does-a-pilot-become-the-traffic-or-atc-host.md) and the tug is one of the sim's own. Even then, whether the sim lists the tug that pushes the pilot's own aircraft is [still open](../findings/which-ground-objects-stand-around-a-busy-airport.md#the-pilots-own-pushback).

## What it can stand on

For GSX, the idea is that one PC's GSX runs the service and the others show what it shows, rather than each PC's GSX running the same service for itself. Dual Input already carries both things that takes, for other features:

- **Vehicles and people,** as shared traffic is carried. `src/engines/object-mirror` picks which of an object's positions to send and plays them back smoothly on the other PCs. It was written so that GSX's vehicles could use it too.
- **Sound,** as one pilot's ATC is carried. Dual Input can [capture any program's sound](../how-it-works/how-does-the-helper-capture-a-programs-sound.md) by the program's name, and GSX plays its own through a program called `Couatl64` (found in our fork of FS Copilot, another developer's shared-cockpit app, on 2026-09-06).

What we've tried:

- **Vehicles can be created again from a recording.** On 2026-09-06, our fork recorded 11 ground vehicles, among them GSX's tugs, fuel trucks, and catering trucks and the sim's baggage carts, and created all 11 in the same sim. Nobody judged how they look when driven.
- **A GSX person walks** when a program [moves their animation along](../findings/which-people-can-a-program-show-and-walk.md#making-one-walk).

If two pilots have different versions of GSX, we expect the worst to be a vehicle missing from one pilot's view, rather than a service that never runs (unverified). A pilot without GSX has none of its models, so they'd most likely see none of its vehicles.

## What's missing

- **A way to ask.** Any pilot should be able to ask for a pushback, with only the pilot flying's PC carrying it out, since only their aircraft moves freely. A profile, the file that says what syncs in an aircraft, can say who may change a control, but not that one pilot asks and another's PC acts.
- **Holding back the asking pilot's own sim,** so it doesn't start a second pushback. [Pick up the levers as control passes](pick-up-the-levers-as-control-passes.md) has how that works and what it can't hold. We've only tried it on the yoke, throttle, and mixture, not on an event such as `K:TOGGLE_PUSHBACK`.

## What to find out first

1. **Can a copy show a jetway at all?** Shared traffic never sees one, since it asks the sim only for aircraft, helicopters, and ground vehicles. The sim does list jetways as objects of another kind, `StaticObject`: two came up within 300m of where we parked at Sarajevo on 2026-10-02 (`experiments/areas/avatars/results/p01-avatar-2026-10-02-21-05-51.txt`). Nobody has tried to create a copy of one and move it, so each PC may have to move its own. Send `K:TOGGLE_JETWAY` on a PC that follows, parked at a gate with a jetway, and see whether it docks.
2. **Is the sim's own tug in its list,** when it pushes the pilot's own aircraft? The finding above says how to check.
3. **How do GSX's vehicles look when driven** by us, with their own moving parts?

And to decide, once it's designed:

- What happens when two pilots call the same service, each on their own PC.
- What happens when control passes in the middle of a pushback.
- How a tug isn't shown twice. Shared traffic carries the sim's own tugs and [nothing of GSX's](../decisions/which-of-a-sims-traffic-is-shared.md#why-so-little-of-whats-on-the-ground), and only an object's title tells whose it is.
