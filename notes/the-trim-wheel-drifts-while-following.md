---
title: The trim wheel drifts while following
kind: item
about: [sync/engine/who-sends, aircraft/baron-58p]
date: 2026-11-17
type: bug
status: later
minor: true
---

On a following PC it can drift from the pilot flying's while the autopilot is engaged.
The following autopilot [trims an aircraft it can't move](what-happens-to-the-58ps-autopilot-while-it-follows.md), faster than we put it back.

The lead: carry the trim in the flight model's sample, as the yoke and rudder are.
That waits until a pilot minds (user, 2026-11-17).
