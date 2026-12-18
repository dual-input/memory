---
title: How does the sim name a cockpit panel?
about: [architecture/core/clients, aircraft/baron-58p]
date: 2026-10-22
evidence: measured
seen_on: [MSFS 2024 1.9.18.0, Black Square Baron 58P]
code: [src/platform/clients/src/sockets.rs, src/apps/profile-extension/dev/panel-stand-in.ts]
---

By a name such as `VCockpit66`, in `globalPanelData.sName`, which is unique within a load, and whose numbers can change from one start of the sim to the next. A cockpit panel is one of the web pages the sim draws a cockpit's screens and gauges in, and each panel's `hello` to the core names it by this ([what it's used for](../how-it-works/how-does-a-cockpit-panel-get-its-panel-modules.md)).

In stage 5's four boots of the sim on 2026-10-22, with the Baron 58P's 20 cockpit panels, the names ran from `VCockpit62` to `VCockpit81` in the first boot, and from `VCockpit41` to `VCockpit60` in each of the next three. That suggests the sim numbers panels as it loads them rather than reading names from the aircraft's files, which is unverified. Whether a panel that reloads keeps its name is [an open item](../items/does-a-reloaded-panel-keep-its-name.md).

## An instrument's key doesn't name a panel

The core first knew a panel by its instruments' keys, which name each instrument by its identifier and its `url`'s query. But the 58P's `VCockpit66` and `VCockpit67` each hold one instrument keyed `GNS_DISABLED`. So in the first boot the core took 66's `hello` for 67 reloading, and closed 67's socket. That's why a panel's name now decides when a new socket replaces an old one (`hello` in `src/platform/clients/src/sockets.rs`). The 58P's two `WasmInstrument` panels kept keys of their own, by their `url`'s query.

## How we know

`tools/sim/clients.ts` read each panel through the sim's inspector in each boot. The results are at `experiments/areas/core/results/2026-10-22-stage-5-session.txt`. The profile extension's development scenes, in `src/apps/profile-extension/dev/panel-stand-in.ts`, list the 58P's instruments in its display picker by the keys their panels' `hello`s gave, with `GNS_DISABLED` in two panels, though a few rows there are changed to show cases the 58P doesn't have.
