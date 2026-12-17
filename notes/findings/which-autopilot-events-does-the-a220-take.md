---
title: Which autopilot events does the A220 take?
about: [aircraft/a220, sim/key-events]
date: 2026-10-05
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, synaptic-aircraft-a220]
code: [experiments/areas/sync/p02-stepped-writes.mjs]
---

None of the four we tried. They're the sim's standard commands for setting an autopilot's heading, speed, and vertical speed, and the Synaptic A220 ignored them all when they came from outside the sim.

They were sent through [SimConnect](../../parts/sim/simconnect.md), the sim's interface for outside programs. Dual Input now sends such [key events](../../parts/sim/key-events.md) as [calculator code](../decisions/why-do-events-and-presets-go-as-calculator-code.md) from inside the sim, and nobody has tried that on the A220.

## What was measured

On MSFS 2024 on 2026-10-05, with the A220 powered at a gate and its autopilot panel lit:

| Event sent | What happened |
| --- | --- |
| `K:HEADING_BUG_SET` to 90 | Nothing |
| `K:HEADING_BUG_INC`, 10 in one frame, then 10 at one a frame | Nothing |
| `K:AP_SPD_VAR_SET` to 250 | Nothing |
| `K:AP_VS_VAR_SET_ENGLISH` to 1500 | The sim's own vertical speed target changed, and was back at 0 within 2 frames |

The test watched the sim's standard autopilot targets and the aircraft's own variables for 3 seconds after each step. It also recorded the data the A220 sends its autopilot panel, which showed no change.

In another test that day, `K:HEADING_BUG_SET` failed again: 4 tries at each of two headings, half a second apart, never showed. The same event worked on the Baron 58P, PA-24, Fenix A320, and PMDG 777.

## What it shows

- **A profile can't rely on these events for the A220's targets.** The plan is to use the controls of the aircraft's own autopilot panel instead. How fast those can be turned is untested.
- **Trying again doesn't help.** This is one reason [a write gets one attempt](../decisions/why-does-a-write-get-one-attempt.md).

## What isn't known

- **Whether the events work as calculator code.** FS Copilot, an earlier shared-cockpit program, once sent `K:HEADING_BUG_INC` that way. Its A220 profile says a burst of them counts as one change, which suggests the aircraft does react. We haven't checked. The route can matter: the Cessna 172's covers [ignored a key event sent through SimConnect](which-key-events-does-an-aircraft-ignore-through-simconnect.md) and took it from inside the sim.
- **Whether the A220 takes `K:AP_MASTER` from outside.** In its files (version 1.0.10), its own autopilot button fires this event, and FS Copilot's profile uses it. We haven't sent it.
- **Altitude.** No altitude event was tried.

## Where to check

The results are in `experiments/areas/sync/results/`: `p02-stepped-writes-2026-10-05-19-37-47.txt` for the table, and `p01-guided-load-2026-10-05-16-54-34.txt` for the repeated tries. The panel's data is in `experiments/areas/commbus/results/p02-commbus-watch-2026-10-05-19-37-55.ndjson`.

More on this aircraft: [A220](../../parts/aircraft/a220.md).
