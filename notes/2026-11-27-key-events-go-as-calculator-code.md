---
title: "`K:` events go as calculator code"
kind: change
about: [sync/state-sync, sim/key-events]
date: 2026-11-27
commits: [d6fd4871]
code: [src/platform/sim-variables/src/actions.rs]
---

A profile's `K:` events go as calculator code from our module, where they went through SimConnect.

[The C172's covers ignored one sent through SimConnect](which-key-events-does-an-aircraft-ignore-through-simconnect.md), and calculator code had worked everywhere.

The module writes calculator code's count of values itself, so a profile that puts one in a name, as `K('2:COVER_SET', …)`, fails to load.

**Watch for:** an event that worked before 2026-11-27 and doesn't now. The route changed for every profile at once, and only the 58P's and the C172's events were compared both ways.
