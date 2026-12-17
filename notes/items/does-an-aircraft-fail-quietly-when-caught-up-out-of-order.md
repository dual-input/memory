---
title: Does any aircraft fail quietly when caught up out of order?
about: [sync/catch-up]
date: 2026-11-09
type: test
status: new
minor: true
needs: [sim]
---

We're looking for a control that does nothing if it's set before another one, but still reads as set. An example would be an APU master switch that tries to start the APU once, as it's switched on, and needs the battery for it. Set before the battery, the switch would read "on" while the APU stayed off.

Dual Input couldn't notice this, because it [checks a write](../how-it-works/how-is-a-write-checked.md) by reading the switch back. The pilot would have a cockpit that looks right and a system that isn't running.

A [catch-up](../../parts/sync/catch-up.md), which sets one pilot's controls to match the pilot flying's, guards against it with [the order it writes in](../decisions/why-does-a-catch-up-use-the-order-values-were-first-taken.md). We chose that order without having seen a real aircraft that needs it. Finding one wouldn't change the choice, but it would let us test the order in the sim, where so far it has only been tested without one.

The Fenix A320 can't show it: its APU master's light came on whatever order the switches were set in (2026-11-09).

To check another aircraft that has an APU, start it cold and dark, write the APU master and then the battery, and see whether the APU starts.
