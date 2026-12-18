---
title: Which objects does the sim run an HTML gauge on?
about: [sim/pages]
date: 2026-10-04
evidence: measured
seen_on: [MSFS 2024 SU6, SunRise 12.2.282174.999, Black Square Baron 58P]
code: [experiments/areas/interface/panel/build.mjs, experiments/areas/interface/panel/src/panel.cpp, experiments/areas/interface/p02-floating-panel.mjs, experiments/areas/interface/p03-ai-gauges.mjs]
---

As far as we found, only on the pilot's own aircraft, along with anything attached to it. A StaticObject of ours with a gauge in its own `panel.cfg` ran no gauge, and an AI copy of the pilot's aircraft ran none of its cockpit's gauges. That "only the pilot's aircraft" is the rule is our inference from those two kinds of object: no SDK page we found says so.

A gauge is the sim's word for a cockpit instrument drawn by a page of its own, such as a GPS screen or a tablet. An aircraft names its gauges in its `panel.cfg`, each in a `[VCockpitNN]` section that puts a page on one of the model's materials, and the sim opens a page titled `VCockpitNN - …` for each ([pages](../../parts/sim/pages.md)). We asked because an object of our own, held in front of the pilot's eye by a module, could have carried a page of ours, and with it a banner that takes clicks. It couldn't, and the banner became an in-game panel ([why the banner is an in-game panel](../decisions/why-is-the-banner-an-in-game-panel.md)).

## An object of ours, with a gauge in its own panel.cfg

On 2026-10-04, in the Black Square Baron 58P, parked, our test package `crosscheck-p02-panel` (`experiments/areas/interface/panel/build.mjs`) spawned a StaticObject, a strip 16cm by 8cm. Its material, `$CROSSCHECK_P02_PANEL`, followed the recipe of the Baron's GTN screen, and a `[VCockpit01]` section in the object's own `panel.cfg` put an HTML gauge on it, the way the Baron's files put the GTN's (read in bksq-aircraft-baronpro 0.1.1, `BaronProfessional_Base_INT.gltf` and `panel.CGVGI/PANEL.CFG`). The gauge counted its frames into `L:CROSSCHECK_P02_GAUGE_FRAMES`, so a probe outside the sim could tell whether it ran.

- **The panel showed solid black.**
- **No page opened for the gauge.** The sim's inspector listed none, and the frame counter read 0 and 0 (`p02-floating-panel-2026-10-04-07-13-12.txt`). The two pages that opened during that run, `VCockpit101 - GTN750_INT` and `VCockpit102 - GTN650_INT_2`, were the Baron's own GTNs, not ours.
- **The same object with its material named `$TabletScreen`**, the Baron's tablet screen, also stayed black, and the inspector listed no page added for it (`p02-floating-panel-2026-10-04-07-20-01.txt`). The pilot says the Baron's tablet draws even while it's stowed, so the tablet's page doesn't reach another model's material of the same name.

In a later round, for the paintings, the package builder warned of keys it didn't know in our files, `[VERSION]` in a `panel.cfg` and `panel` in `[fltsim.0]` of a `sim.cfg`, which fits the sim not reading a panel for an object that isn't an aircraft ([can a livery painting show a page on an object of ours?](can-a-livery-painting-show-a-page-on-an-object-of-ours.md), where those warnings came up). No warnings are recorded for the gauge's own round.

Holding the object in front of the eye wasn't the trouble. Our module, `crosscheck-p02-panel` (`experiments/areas/interface/panel/src/panel.cpp`), placed it 35cm ahead of the eye every frame from `fsCameraGet` in the `SIMOBJECT` referential, with the aircraft's pose led by one frame, and logged no error over 2,264 frames in one run (`p02-floating-panel-2026-10-04-07-39-42.txt`). Nothing in the cockpit hid it.

## An AI copy of the pilot's aircraft

With the pilot in the Baron, `experiments/areas/interface/p03-ai-gauges.mjs` spawned a second Baron 58P as an AI object 40m ahead. The inspector listed 20 cockpit pages before and 20 after, and the one page added was `VLivery02 - BksqBaronLiveryRegistration`, the copy's tail-number painting (`p03-ai-gauges-2026-10-04-07-09-26.txt`). Five later spawns, 15m ahead, each added one such painting page and no cockpit page (`p03-ai-gauges-2026-10-04-08-02-09.txt` to `-08-05-18.txt`).

So the sim gave the copy its livery painting, a page of another kind, and none of its gauges.

## Attachments: the way that would work, and why we don't take it

A model attached to the pilot's aircraft does run gauges, as part of that aircraft:

- A2A's Aerostar 600 brings in its GTNs, its KLN90B, and its tablet as attachments, each carrying its own `panel.cfg` (read in a2a-aircraft-aerostar600 1.0.6, `presets/a2a/Base/config/attached_objects.cfg` and `attachments/a2a/*/panel/panel.cfg`).
- The SDK says the sim "loads both _VPaintings_ and _VCockpits_" from an attachment's panel ([Modular SimObject Merging](https://docs.flightsimulator.com/msfs2024/retail/content-configuration/modular-simobjects/modular-simobject-merging/)).

The aircraft's own preset lists its attachments, though, so a gauge of ours that way would mean adding or changing a file in every aircraft's package, which we ruled out ([does Dual Input ever change another developer's package?](../decisions/does-dual-input-ever-change-another-developers-package.md)).

## A module can't draw a panel either

A standalone WASM module, such as ours, can't draw onto an object in place of a page. Each of the SDK's drawing calls takes a gauge's `FsContext`, such as `fsRenderCreateTexture(FsContext ctx, …)`, and a standalone module has none (read in MSFS 2024 SDK 1.7.3, `MSFS_Render.h`). Only a gauge gets one, and that brings back the question above.

## What's measured, and what's inferred

- **Measured:** no gauge ran on a StaticObject of ours from its own `panel.cfg`, on two materials, and none of the Baron's cockpit gauges ran on an AI copy of it.
- **Read in files:** attachments carry gauges, by A2A's files and the SDK's page.
- **Inferred, and unverified:** that the sim runs cockpit gauges, HTML and WASM alike, only on the pilot's own aircraft and its attachments. We tried a gauge on a StaticObject and on an AI aircraft, and on no other kind of object: the minimal aircraft of our own that we spawned later carried only a painting.

## Where to check

- The object of ours: `experiments/areas/interface/results/p02-floating-panel-2026-10-04-07-13-12.txt` and `-07-20-01.txt`, each with its screenshots in the folder of the same name. A first run's record, `p02-floating-panel-2026-10-04-07-05-20.ndjson`, was stopped before its report.
- The AI copy: `experiments/areas/interface/results/p03-ai-gauges-2026-10-04-07-09-26.txt`, whose record has both lists of page titles.
- `build.mjs` today builds no gauge object: its comment records the round, and its `o.panel` branch still writes a `[VCockpit01]` section, but none of its objects sets `panel` any more, so a rerun needs one added back.
