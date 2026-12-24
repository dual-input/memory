---
title: Move displays and plugins
about: [project-memory, pointer-sync, profiles]
date: 2026-12-24
type: upkeep
status: done
project: move-the-old-record
led_to: [how-does-a-press-on-a-display-reach-the-other-pilots, how-does-a-display-play-another-pilots-press, when-does-a-display-lock, why-does-a-press-cross-as-it-happens, does-a-played-press-work-like-a-pilots-own, how-does-dual-input-read-a-gauges-own-javascript, why-does-v1-build-no-plugins, what-do-the-58ps-gauges-keep-to-themselves, what-can-a-script-in-quickjs-ng-do-that-a-replay-cant-repeat, try-the-rest-of-pointer-sync-in-the-sim, try-the-58ps-gauge-entries-in-every-mode]
---

How a press on a cockpit display reaches the other pilots' displays, which displays it can't reach, and why there are no plugins yet.

Presses on displays are a part of their own now, [pointer sync](../../parts/pointer-sync.md). Which displays it covers was here already, in [which displays a profile syncs](../how-it-works/which-displays-does-a-profile-sync.md). What the plugins page said about reading a gauge's JavaScript is under [Profiles](../../parts/profiles.md), and what it said of the sandbox under [the sandbox](../../parts/profiles/sandbox.md).

`record/areas/pointer-sync/` and `record/areas/plugins/` are gone, with decisions 020, 062, and 063, four sections of `record/areas/architecture/decisions.md`, and one of `record/areas/interface/decisions.md`. Four raw results moved to `experiments/areas/pointer-sync/results/` and `experiments/areas/plugins/results/`. The code's comments lost their 31 links to these, and three docs pages name the notes in their sources.

The check corrected 19 details, six of them places that gave FS Copilot what we had built in our own fork of it, and found four facts that no note had.
