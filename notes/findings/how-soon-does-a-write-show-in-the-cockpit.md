---
title: How soon does a write show in the cockpit?
about: [sim/simconnect]
date: 2026-10-05
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999]
code: [experiments/areas/sync/p01-guided-load.mjs]
---

Within 2 frames of the simulator, or 34ms at 31 frames a second, when a write sets a simple value and the aircraft accepts it. Anything the aircraft works out from that value, such as a lamp or a display, can take much longer: up to 1.2 seconds in our tests.

A write is Dual Input setting a control in one pilot's cockpit to match the other's. It shows once the sim reports the new value back.

## Simple values

On 2026-10-05, in MSFS 2024, a test program wrote values through [SimConnect](../../parts/sim/simconnect.md), the sim's interface for outside programs, and read them back every frame. It ran on 10 loads of six aircraft: the Baron 58P, Fenix A320, PA-24, A220, A350, and PMDG 777.

| Written | Showed after |
| --- | --- |
| Heading bug, with the event `K:HEADING_BUG_SET` | 2 to 34ms, 1 or 2 frames, except on the A220 |
| Altimeter setting, with the event `K:KOHLSMAN_SET` | 2 to 34ms, 1 frame |
| A variable made for the test | 3 to 34ms, 1 or 2 frames |
| The Baron's armrest variable | 4 to 34ms, 1 or 2 frames |

Every write that showed did so on the first try. The [A220](which-autopilot-events-does-the-a220-take.md) ignored the heading event, and three more tries changed nothing.

When two writes to the same variable were sent back to back, the second always won: 20 of 20 on every load for the test's own variable, and 10 of 10 for the heading bug on the Baron, PA-24, Fenix, and 777.

Showing isn't the same as staying. The A350 showed the new heading, then [put its own back](what-sets-the-a350s-heading.md) within a few frames.

## Values the aircraft works out

| Written | What followed | After | Measured |
| --- | --- | --- | --- |
| [Altitude hold](how-soon-does-the-sim-show-an-autopilot-events-effect.md) on the Baron 58P | The autopilot's mode | 27 to 42ms, 2 or 3 frames at about 70 a second | 2026-11-19 |
| [The Fenix's heading counter](how-does-the-fenix-read-its-knobs.md) | The heading on its autopilot panel | 203 and 255ms | 2026-10-05 |
| The Fenix's battery 1 switch | [Battery 2's OFF light](what-do-the-fenix-a320s-lights-show.md) | 1.2 seconds | 2026-10-05 and 2026-11-09 |

## Through Dual Input itself

These times run from a second pilot's change to the value showing in the sim, so they include Dual Input's own work. The second pilot was a test program.

| Written | Showed after | Measured |
| --- | --- | --- |
| Switches on the Fenix A320 | about 130ms, with one at 248ms and one at 289ms, which includes battery 2's light going out | 2026-11-09 |
| Heading bug, altimeter, and cabin heat on the Baron 58P | 130 to 135ms, or 292 to 302ms | 2026-11-18 |

The Baron's times fall into two tight groups. That may come from how often the test looked, so treat them as upper limits.

From Dual Input's own write to its reading, it's sooner. In a playback in the Baron on 2026-11-26, the heading bug's 64 changes each showed after 19 to 53ms, altitude hold after 38ms, and the battery after 22 and 45ms. The frame rate wasn't noted.

## What it shows

- **Read the control, not its lamp.** An aircraft's profile, the file that says what to read and write, should read the value it writes.
- **A failed write is worth reporting, not repeating.** Dual Input [tries once](../decisions/why-does-a-write-get-one-attempt.md).
- **The [1.5-second check](../decisions/why-is-a-write-checked-after-1-5-seconds.md) has plenty of room for a control's own value.** The slowest here took 302ms. A light comes much closer: battery 2's took 1.2 seconds.
- **A reading just after a write can be out of date.** Writes that depend on what the cockpit reads [wait for earlier ones to show](../how-it-works/when-does-a-write-wait.md).

## What isn't known

- **Low frame rates.** The simple values were tested only at about 31 frames a second.
- **Writes to two different variables.** Nobody has tested whether an aircraft sees them in the order they were sent.
- **Events sent the way Dual Input sends them now.** The first table used SimConnect. Since 2026-11-27, a profile's events go as [calculator code](../decisions/why-do-events-and-presets-go-as-calculator-code.md) from inside the sim. On the Baron, a heading bug event sent that way showed in the next frame, about 16ms later. The other aircraft weren't timed.

## Where to check

- Simple values: the `show` lines in `experiments/areas/sync/results/p01-guided-load-2026-10-05-*.txt`, from `p01-guided-load.mjs`. The one ending in `16-45-26` is an earlier load that isn't among the 10.
- The Fenix: `p02-stepped-writes-2026-10-05-*.txt`, in the same folder
- The autopilot and the heading bug in calculator code: `p33-frame-order-2026-11-19-19-17-58.txt`, in the same folder
- From Dual Input's own write: `experiments/areas/profiles/results/2026-11-26-sync-log-in-the-sim.txt`
- Through Dual Input: `2026-11-09-stage-14-session-reruns.txt` and `2026-11-18-stage-14b-session-in-the-sim.txt`, in `experiments/areas/sync/results/`
