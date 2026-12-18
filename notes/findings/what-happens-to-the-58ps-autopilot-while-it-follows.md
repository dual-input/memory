---
title: What happens to the 58P's autopilot while it follows?
about: [aircraft/baron-58p, sim/autopilot]
date: 2026-11-19
evidence: measured
seen_on: ["MSFS 2024, version not recorded", bksq-aircraft-baronpro 0.1.1]
code: [experiments/areas/flight-model/p40-handover-autopilot/]
---

It keeps trying to fly an aircraft it can't move, and its effort builds up. When that PC's pilot takes control, the effort is released at once: the trim runs away and the aircraft rolls, then the autopilot settles it within about 9 seconds.

In a shared flight, one PC flies the aircraft and the others follow. Dual Input freezes a following PC's aircraft and places it where the flying one is. The [Baron 58P](../../parts/aircraft/baron-58p.md)'s autopilot, the KFC 150, stays engaged there and goes on steering.

## What was measured

On 2026-11-19, in MSFS 2024, a 58P followed a simulated second pilot flying straight and level at 3,100 ft, with heading and altitude hold on. Then it took control. A cockpit panel read it 30 times a second.

| | Run 1 | Run 2 |
| --- | --- | --- |
| Aileron held during the last 10s of following | 14.6% to 18.7% | 15.4% to 21.4% |
| Elevator trim at the handover | -3.7% | -6.1% |
| Elevator trim within 0.5s after | +38.7% | -55.1% |
| Largest bank, within about 2.5s | 7.2° | 7.9° |
| Largest heading change | 4.5° | 5.0° |
| Height compared with the start, once settled | 109 ft above | 76 ft below |

With the autopilot off, the aileron and trim stayed still before and after the handover. That comparison is weaker than it looks, because the autopilot may also have had no power by then.

Other flights show the same push:

- **2026-11-17:** the pilot watched the trim run to full nose-down while following, although Dual Input kept [putting it back](../decisions/why-is-a-following-pilots-change-put-back.md).
- **2026-11-18:** the trim read -11.67% to -8.33% while following, where the flying pilot's read -5%. After the two handovers, the aircraft banked up to 16° and 24°.
- **2026-11-11, two real pilots:** four handovers had the autopilot engaged. In one, the trim went from -7% to -44% in the last 2 seconds of following, and to -91% within half a second after. In another, it held at -13%.

## Why it builds up

The KFC 150 is the sim's own autopilot. The autopilot wanted a bank of 3° to 5°, which the frozen aircraft never reached, so it kept holding aileron. The sim's documentation says an autopilot controller starts fresh only after 10 frames without running, and here it never stops running.

Writing the old pilot's trim [as control passes](../how-it-works/what-happens-to-the-pilot-flyings-entries-when-control-passes.md) doesn't prevent it. The autopilot moves the trim away again within a second.

## It can also change the flying pilot's target

Vertical speed mode came on twice in a following 58P, and each time its autopilot set a target of its own: 100 feet per minute, then 400. Dual Input sent each to the flying pilot's PC as if a pilot had chosen it. This was found in the recordings of the 2026-11-11 flight, and is a known limit.

## What's being done

Nothing is built. We accepted the roll and trim as a known limit on 2026-11-19. On 2026-12-05 the [Cessna 172](../../parts/aircraft/c172.md) showed that quick handovers make it worse: after 7 in 32 seconds, the aircraft rolled over and dived into the water. We're waiting to see whether ordinary handovers cause trouble too.

One possible fix is to turn the autopilot off for more than 10 frames at the handover, then on again in the same modes. The two runs above were meant to test it too, but after the first handover the autopilot didn't engage again, so it remains untested. The disengage tone could also alarm a pilot, so we see it as a last resort.

A different fault, a stuck heading bug, [made the 58P drift](what-made-the-58p-drift-after-a-handover.md) in the first flight with friends.

## Where to check

- The two runs: `p40-handover-autopilot-2026-11-19-*` in `experiments/areas/flight-model/results/`
- The two-pilot flight: `experiments/areas/flight-model/results/2026-11-11-flight-with-friends-trim-at-handovers.txt`
- Why it builds up: [why does the sim's autopilot wind up in a frozen aircraft?](why-does-the-sims-autopilot-wind-up-in-a-frozen-aircraft.md), and the C172's quick handovers: [what happens to the C172's autopilot through quick handovers?](what-happens-to-the-c172s-autopilot-through-quick-handovers.md)
