---
title: A following autopilot sends its own vertical speed target
kind: item
about: [sync/engine/readings, sim/autopilot, aircraft/baron-58p]
date: 2026-11-17
type: bug
status: later
---

A following PC's autopilot works out its own vertical speed target when the mode engages, and sync sends it as its pilot's change.

When vertical speed mode reached the following 58P, its autopilot set its target to 100 fpm and then 400 fpm, likely its own climb rate (unverified), and its altitude preselector, the KAS 297B, armed the same.
Both went to the pilot flying as changes, and 400 landed.

It isn't written twice with one value, as [`ignore`](how-does-ignore-work.md) assumes of an entry that reads a value: each aircraft works out its own.

The user left it a known limit for v1 on 2026-11-17.
