---
title: "`fsVarsBVarCall` with a value lands once and then jams that input event for everyone, until the flight is loaded again"
kind: finding
about: [sim/input-events, sim/calculator-code, aircraft/baron-58p]
date: 2026-11-17
evidence: measured
seen_on: ["MSFS 2024, version not recorded", bksq-aircraft-baronpro 0.1.1]
code: [experiments/areas/sync/p32-presets/]
---

In the 58P, parked, with our module calling presets on command:

- `fsVarsBVarCall` with a value moved the control the first time, on all four presets tried.
  Nothing moved it after that: not our module, not a panel, not calculator code, and the knob was stuck under the mouse too.
  38 calls in all, across the four.
- Loading the flight again cleared it.
- Calculator code from our module took every value, 8 of 8 on the heading bug and 8 of 8 on a cabin heat handle.
- A panel's calls took every value too, as long as `fsVarsBVarCall` hadn't come first.
- Called with *no* value, as for a `_Toggle`, it works: the 58P's battery moved in 101ms and 133ms.

Why it jams is unknown.

This was behind [the 58P's drift](what-made-the-58p-drift-after-a-handover.md).

## History

- 2026-11-17: A preset called from a WASM module was thought to take only its first value whatever call was used. The test had called `fsVarsBVarCall` first, which had jammed the control before calculator code had its turn.
