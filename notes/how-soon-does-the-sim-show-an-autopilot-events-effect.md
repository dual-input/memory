---
title: An autopilot mode changes 2 to 3 frames after its event, whatever the route, so a check made as the next event goes reads the old mode
kind: finding
about: [sim/autopilot, sim/key-events, aircraft/baron-58p]
date: 2026-11-19
evidence: measured
seen_on: ["MSFS 2024, version not recorded", bksq-aircraft-baronpro 0.1.1]
code: [experiments/areas/sync/p33-frame-order/]
---

In the 58P with its engines running, at about 70 fps, `K:AP_ALT_HOLD` from vertical speed mode:

| Sent from | Altitude hold first read as on |
| --- | --- |
| Our module, as calculator code | 2 or 3 of its frames later, 31ms to 41ms |
| Our module, through the SDK's Events API | 2 frames later, 27ms to 30ms |
| SimConnect | Its 2nd frame, 27ms to 29ms |
| A cockpit panel | Its 2nd frame, 41ms to 42ms |

- `K:AP_PANEL_VS_HOLD` sent with it, guarded by its own variable in calculator code, still read vertical speed mode as on: 15 of 15.
- Unguarded, the two left both modes off: 15 of 15.
- Two events sent together apply in the order sent, through every route.
- `K:AP_VS_OFF` turns altitude hold off too, so even the on and off events undo each other.

Other controls are quicker.
`K:HEADING_BUG_SET` read back in the next frame, and the taxi light's input event in the same code as its toggle.
