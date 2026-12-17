---
title: "One cockpit panel hears the `H:` events for the whole aircraft, beside the sim's own handler, and the core picks which"
kind: decision
about: [sync/state-sync, sim/html-events]
date: 2026-11-21
rests_on: []
code: [src/platform/sim-variables/src/panels.rs, src/platform/clients/src/panels.rs]
---

An `H:` event reaches every panel, so a handler in each would report it once a panel.

The handler registers itself with `Coherent.on("OnInteractionEvent", …)` next to the sim's own.
FS Copilot wraps each instrument's handler instead, which puts its code in the way of the pilot's input: if that code fails, so do the clicks.

The first panel that asks and holds an instrument gets the module, and keeps it by name when it reloads.
[Whether a reloaded panel always keeps its name](does-a-reloaded-panel-keep-its-name.md) is unmeasured.

## History

- 2026-11-21: State sync knew its panel by its instruments' keys. Two of the 58P's panels each hold one instrument with the same key, `GNS_DISABLED`, so both could get the module, and every `H:` event would have come twice.
