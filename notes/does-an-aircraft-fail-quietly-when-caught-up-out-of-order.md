---
title: Does any aircraft fail quietly when caught up out of order?
kind: item
about: [sync/catch-up]
date: 2026-11-09
type: check
status: new
minor: true
needs: [testing]
---

Check whether any aircraft has a control that fails when it's set before another, and still reads as set.
[Catch-up's order](why-does-a-catch-up-use-the-order-values-were-first-taken.md) protects against it, and we've never seen one.
The Fenix's APU master lit whatever the order, so it can't show it.

Write an APU master before the battery on an aircraft with an APU, and see whether it starts.
