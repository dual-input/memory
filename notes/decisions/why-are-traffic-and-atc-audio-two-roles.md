---
title: Why are traffic and ATC audio two roles?
about: [traffic, atc-audio, session]
date: 2026-10-31
rests_on: []
code: [src/features/traffic/core/src/lib.rs, src/features/atc-audio/core/src/lib.rs, src/platform/session/src/slice.rs]
---

Because some crews want one without the other. "Share my traffic" makes a pilot the traffic host, whose AI traffic everyone sees, and "Share my ATC" makes a pilot the ATC host, whose air traffic control app everyone hears. One pilot can hold both roles, or two pilots one each, and Dual Input doesn't check which.

[How a pilot becomes the traffic or ATC host](../how-it-works/how-does-a-pilot-become-the-traffic-or-atc-host.md) says how each role is taken, kept, and lost. We decided this on 2026-10-31 (decision 057).

## Who wants only one

- **ATC without traffic:** a crew whose traffic packs or scenery don't match. The shared aircraft would go missing, show as a stand-in, or float over the ground, while the sound of ATC works for everyone.
- **Traffic without ATC:** a pilot whose traffic comes from a program with no ATC voice.
- **One of each, on two PCs:** one pilot runs an ATC app that adds no traffic, and another runs a program that does. We had set this aside as too rare to support, and two switches support it anyway.

## What we turned down

- **One switch for both,** "Share my traffic and ATC", which was the plan until then. Once the EFB app gave traffic and ATC audio a tab each, the switch had no good place. It would sit on one tab and need explaining on the other, or show up on both.
- **One host who picks either half.** Dual Input would need an extra rule that both roles always name the same pilot.

Two switches need nothing new. Each role was already a shared value of its own in the session, so each switch sets its own. Our fork of FS Copilot, another developer's shared-cockpit app, had also given traffic and ATC audio a host each.

They had been two values since 2026-10-14, for the code's sake. Each feature can be deleted whole, and with one role for both, deleting traffic would have taken ATC's role with it.

## What a crew with two hosts may notice

ATC may talk about aircraft the crew doesn't see. An ATC app works with the traffic in its own pilot's sim, which may not match what the traffic host shares (unverified, and likely to differ from app to app).

Dual Input doesn't warn about it. A crew that wants ATC and traffic to match has one pilot turn both switches on.

## History

- 2026-10-31: One switch, "Share my traffic and ATC", was to take both roles together.
- 2026-10-14: One role was to cover both traffic and ATC audio (decision 044), since a crew with two hosts looked too rare to support.
