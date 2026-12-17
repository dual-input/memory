---
title: A write an aircraft takes shows in what we read within 2 frames, and of two writes to one variable in one frame the second wins
kind: finding
about: [sim/simconnect]
date: 2026-10-05
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999]
code: [experiments/areas/sync/p01-guided-load.mjs]
---

Ten loads of six aircraft (the 58P four times, the Fenix twice, the PA-24, A220, A350, and PMDG 777 once), 2 minutes after Ready to fly, at about 30 fps:

| Written | Read | Showed after |
| --- | --- | --- |
| `K:HEADING_BUG_SET` | `A:AUTOPILOT HEADING LOCK DIR` | 2ms to 34ms, 1 or 2 frames, on every aircraft but the A220, where it never did |
| `K:KOHLSMAN_SET` | `A:KOHLSMAN SETTING MB:1` | 2ms to 34ms, 1 frame |
| An `L:` variable of our own | itself | 3ms to 34ms, 1 or 2 frames |
| The 58P's `L:var_FrontArmrest` | itself | 4ms to 34ms, 1 or 2 frames |

- Two writes of one `L:` variable back to back: the second won 20 of 20 on every aircraft.
- Two `K:HEADING_BUG_SET` back to back: the second won 10 of 10 on the 58P, PA-24, Fenix, and 777.
- Every write that landed did so on its first try. The A220's heading, which it ignores, hadn't landed after 3 retries.

What an aircraft computes from a write takes longer: the Fenix's flight control unit followed its heading counter after 203ms to 255ms.
An [autopilot's mode](how-soon-does-the-sim-show-an-autopilot-events-effect.md) takes 2 to 3 frames.

Two writes to *different* variables weren't tested ([open](do-writes-to-two-variables-keep-their-order.md)).
