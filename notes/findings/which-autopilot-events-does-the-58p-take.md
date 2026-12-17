---
title: Which autopilot events does the 58P take?
about: [aircraft/baron-58p, sim/key-events]
date: 2026-11-17
evidence: measured
seen_on: ["MSFS 2024, version not recorded", bksq-aircraft-baronpro 0.1.1]
code: [experiments/areas/sync/p31-handover/]
---

It takes separate on and off events for heading, nav, approach, and back course mode, and on events for altitude hold and vertical speed mode. The off events for those last two exist as well, but our tests don't show that each turns off its own mode.

These are [key events](../../parts/sim/key-events.md), the sim's built-in commands. An on or off event says which state is wanted, while a toggle flips whatever is there. So a profile, the file that tells Dual Input how to sync an aircraft, doesn't have to use toggles for the first four.

## What was measured

On 2026-11-17, in the air with the autopilot on, a script in a cockpit panel sent the events below. It read all six modes a second after each step. Most were sent once:

| Mode | On | Off |
| --- | --- | --- |
| Heading | `K:AP_HDG_HOLD_ON` worked | `K:AP_HDG_HOLD_OFF` worked |
| Nav | `K:AP_NAV1_HOLD_ON` worked | `K:AP_NAV1_HOLD_OFF` worked |
| Approach | `K:AP_APR_HOLD_ON` worked | `K:AP_APR_HOLD_OFF` worked |
| Back course | `K:AP_BC_HOLD_ON` worked, and turned approach on too | `K:AP_BC_HOLD_OFF` turned both off |
| Altitude hold | `K:AP_ALT_HOLD_ON` worked | `K:AP_ALT_HOLD_OFF` was sent only when the mode was already off |
| Vertical speed | `K:AP_VS_ON` worked, and turned altitude hold off | `K:AP_VS_OFF` was sent only together with `K:AP_ALT_HOLD_ON`, and both modes ended off |

A second test, on 2026-11-19 with the aircraft parked, sent `K:AP_ALT_HOLD_ON` and `K:AP_VS_ON` as [calculator code](../../parts/sim/calculator-code.md), the way Dual Input sends events. Both worked there too.

## What it shows

- **The modes aren't independent.** In the second test, `K:AP_VS_OFF` sent alone turned altitude hold off. When both are sent to go from vertical speed mode to altitude hold, it has to go before `K:AP_ALT_HOLD_ON`, not after. [How soon does the sim show an autopilot event's effect?](how-soon-does-the-sim-show-an-autopilot-events-effect.md) has more on the order.
- **Our test profile doesn't use these events yet.** In `tools/test-profiles/aircraft/bksq-baronpro.yaml`, five of the six modes use a `toggle`, and altitude hold has a function of its own. Dual Input compares the mode before it sends a toggle, and [waits for other writes first](../how-it-works/when-does-a-write-wait.md).

## What isn't known

- **Whether `K:AP_ALT_HOLD_OFF` turns altitude hold off,** and whether `K:AP_VS_OFF` alone turns vertical speed mode off.
- **Whether the heading, nav, approach, and back course events work as calculator code.** They were sent only from a panel.

## Where to check

- The first test: `experiments/areas/sync/results/p31-handover-2026-11-17-17-57-21.txt`, under "The autopilot's modes"
- The second test: `experiments/areas/sync/results/p33-frame-order-2026-11-19-19-17-58.txt`. Its script, `experiments/areas/sync/p33-frame-order/probe.mjs`, uses the two on events to set up each run

More on this aircraft: [Baron 58P](../../parts/aircraft/baron-58p.md). For one that ignored the events we tried, see [Which autopilot events does the A220 take?](which-autopilot-events-does-the-a220-take.md)
