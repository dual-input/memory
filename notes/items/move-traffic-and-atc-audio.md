---
title: Move traffic and ATC audio
about: [project-memory, traffic, atc-audio]
date: 2026-12-24
type: upkeep
status: done
project: move-the-old-record
led_to: [how-does-one-pilots-traffic-reach-the-others, how-does-a-pc-show-another-pilots-traffic, which-of-a-sims-traffic-is-shared, why-is-shared-traffic-drawn-a-second-behind, why-are-traffic-and-atc-audio-two-roles, do-traffic-copies-move-smoothly, what-do-an-ai-aircrafts-lights-and-flaps-read, what-does-shared-traffic-cost, which-ground-objects-stand-around-a-busy-airport, what-happens-when-a-program-creates-an-aircraft-the-sim-lacks, how-does-one-pilots-atc-reach-the-others, which-atc-apps-does-dual-input-find-by-itself, why-does-shared-atc-wait-before-it-plays, how-far-behind-does-shared-atc-play, try-the-rest-of-traffic-and-atc-in-the-sim]
---

How one pilot's AI traffic and ATC app show up in everyone else's sim.

Each is a part of its own now, [Traffic](../../parts/traffic.md) and [ATC audio](../../parts/atc-audio.md). What pilots see of them, and how a pilot takes either role, were here already, in [what the Traffic and ATC audio tabs show](../decisions/what-do-the-traffic-and-atc-audio-tabs-show.md) and [how a pilot becomes the traffic or ATC host](../how-it-works/how-does-a-pilot-become-the-traffic-or-atc-host.md). So was how the sound is captured and played, under [the core helper](../../parts/architecture/core/helper.md).

`record/areas/traffic-atc/` is gone, with decisions 007 and 057, six sections of `record/areas/architecture/decisions.md`, and two of `record/areas/interface/decisions.md`. Its four raw results moved to `experiments/areas/traffic-atc/results/`. The code's comments lost their links to these, and two docs pages name the notes in their sources.

The check corrected 28 details and found four facts that no note had. The biggest was how far behind ATC plays, which every old page gave as 130ms.
