---
title: The trim wheel drifts while following
about: [sync/engine/who-sends, aircraft/baron-58p]
date: 2026-11-17
type: bug
status: later
minor: true
---

While the autopilot is engaged, the trim wheel in the cockpit of a pilot who isn't flying can move away from where the pilot flying has it. In a [Baron 58P](../../parts/aircraft/baron-58p.md) on 2026-11-17, it ran to full nose-down.

Dual Input holds that pilot's aircraft in place behind the one being flown, but the aircraft's own autopilot keeps running. It [trims an aircraft it can't move](../findings/what-happens-to-the-58ps-autopilot-while-it-follows.md), and does so faster than Dual Input [puts the trim back](../decisions/why-is-a-following-pilots-change-put-back.md).

While the pilot only follows, the wheel is just in the wrong place, and [they get no warning](../decisions/why-does-a-following-machine-not-warn-about-the-pilot-flyings-entries.md). When they take control, their PC sets the trim to the old pilot's value, but an engaged autopilot can move it away again within a second. That's a separate item: [the 58P banks by itself after a handover](the-58p-banks-and-trims-by-itself-after-a-handover.md).

A possible fix is to send the trim along with the aircraft's movement, as the yoke and rudder already are, instead of as a separate change to a control. Nobody has tried it. We decided on 2026-11-17 to wait until a pilot minds the drift.
