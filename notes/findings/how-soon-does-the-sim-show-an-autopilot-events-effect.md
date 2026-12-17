---
title: How soon does the sim show an autopilot event's effect?
about: [sim/autopilot, sim/key-events, aircraft/baron-58p]
date: 2026-11-19
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1]
code: [experiments/areas/sync/p33-frame-order/]
---

About two or three frames after the event is sent, or 27 to 42ms at 70 frames a second. It never showed in the same frame. Until it does, anything that reads the autopilot still sees the old mode.

An autopilot event is a command such as `K:AP_ALT_HOLD`, which switches altitude hold on or off. Dual Input sends these to make one pilot's autopilot match the other's. The delay matters when two commands go together and the second depends on what the first did.

## What was measured

The test ran on 2026-11-19 in MSFS 2024 12.2.282174.999, in a [Baron 58P](../../parts/aircraft/baron-58p.md), whose autopilot is [the sim's own](../../parts/sim/autopilot.md). The aircraft was version 0.1.1. It was parked with its engines running and the autopilot's main switch off, but the modes could still be selected.

With vertical speed mode on, `K:AP_ALT_HOLD` was sent twice for each row below. It turns altitude hold on and vertical speed mode off, and both changes always showed together.

| Sent from | First seen | Time |
| --- | --- | --- |
| Dual Input's module inside the sim, as [calculator code](../../parts/sim/calculator-code.md) | 2 or 3 frames later | 31 and 41ms |
| The same module, through the sim's Events API | 2 frames later | 27 and 30ms |
| An outside program, through [SimConnect](../../parts/sim/simconnect.md) | 2nd frame after | 27 and 29ms |
| A cockpit panel's script | 2nd frame after | 41 and 42ms |

Two more sends went through SimConnect with the module reading the result. The change showed in the module's next frame, after 12 and 14ms, but that clock started at the module's first reading, which came after the send.

Dual Input now uses the first route for every event in a profile, the file that lists an aircraft's controls.

Other controls were quicker. Setting the heading bug showed in the next frame, and the taxi light's input event read its new position at once, in the same code that toggled it.

## What happens when two commands go together

Vertical speed mode has a toggle, `K:AP_PANEL_VS_HOLD`. Suppose it's sent right after `K:AP_ALT_HOLD`, to make sure vertical speed mode is off:

| Test | Result |
| --- | --- |
| Both sent together | Both modes ended off, 15 of 15 |
| The toggle sent only if vertical speed mode still read "on", checked inside the sim in the same frame or the next | It always still read "on", so the toggle went anyway and both modes ended off, 15 of 15 |

The sim does keep the order: two events sent together took effect in the order they were sent, 12 of 12. Order matters even for commands that only switch a mode on or off. On this autopilot, `K:AP_VS_OFF` also turns off altitude hold, so it has to go first.

## What it shows

Checking inside the sim just before sending a toggle doesn't help, because the check reads the old mode too. So Dual Input's sync engine holds such a command until the earlier one's effect has been read back, or until it gives up on that after 1.5 seconds: [When does a write wait?](../how-it-works/when-does-a-write-wait.md) The choice is explained in [Why do writes that read the cockpit wait in the engine?](../decisions/why-do-writes-that-read-the-cockpit-wait-in-the-engine.md)

## What isn't known

- **Other aircraft and frame rates.** Only the 58P was tested, at about 70 frames a second.
- **In the air.** The same pair has ended two other ways there:
  - In a test on 2026-11-17, flying with the autopilot on, it was sent from a panel and altitude hold stayed on. That test also sent the toggle with a different value, and nobody has found which difference mattered.
  - On the first flight with two pilots, on 2026-11-11, it left vertical speed mode on and altitude hold off. The two commands may have landed in different frames.

## Where to check

- Results: `experiments/areas/sync/results/p33-frame-order-2026-11-19-19-17-58.txt`
- The test: `experiments/areas/sync/p33-frame-order/probe.mjs`
