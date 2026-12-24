---
title: Do traffic copies move smoothly?
about: [traffic, sim/objects]
date: 2026-11-15
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, Black Square Baron 58P, BeyondATC, FSLTL, our fork of FS Copilot]
code: [src/features/traffic/routines/src/lib.rs, src/engines/object-mirror/src/playout.rs]
---

Yes, on one PC: they moved a little more evenly than the aircraft that BeyondATC, an air traffic control app with traffic of its own, flew in the same sim. Nobody has measured them between two PCs over the internet yet.

One pilot in a session can share their AI traffic, the other aircraft that the sim or an add-on flies around them. Every other pilot's sim then shows a copy of each, which Dual Input moves in every frame along the path it receives ([how](../how-it-works/how-does-a-pc-show-another-pilots-traffic.md)). We measured the first copies in our fork of FS Copilot, another developer's shared-cockpit app, where we first built traffic.

| Whose aircraft | Measured | Unevenness, median | Worst |
| --- | --- | --- | --- |
| Dual Input's copies | 2026-11-15 | 0.16 | 0.43 |
| BeyondATC's own, in the same sim that day | 2026-11-15 | 0.21 | 2.01 |
| Our fork's copies | 2026-09-06 | 0.17 | 0.17 |
| BeyondATC's own | 2026-09-06 | 0.56 | 0.56 |

BeyondATC released an update for smoother traffic between the two days, which is most likely why its number fell.

## What the number means

At every frame the sim draws, a probe reads where an aircraft is, and works out how far it came since the frame before. The number is how much that step changes from one frame to the next, on average, compared with the average step.

- **0** is perfectly even motion.
- **Around 1** is standing still, then jumping.
- **0.16** at 20 kt and 30 frames a second is a step of about 34cm that changes by about 5cm each time (worked out).

Some of it isn't the copy's fault. When one frame takes longer than the last, even an aircraft in perfect motion moves further in it. We haven't worked out how much of the 0.16 that is. Recording how long each frame took, beside the steps, would tell.

**It doesn't see everything.** A copy goes straight from one reading to the next, half a second apart, so it cuts the corner in a turn a little. It's also drawn [a second behind](../decisions/why-is-shared-traffic-drawn-a-second-behind.md). Neither changes the number.

**The two days weren't measured quite alike.** Our fork's tool compared only how far an aircraft moved over the ground. Dual Input's probe counts changes of direction and height too, so it's a little stricter. 0.16 against 0.17 is no real difference.

## Dual Input's copies

On 2026-11-15, a real sim at San Francisco (KSFO) showed about 105 copies. The pilot who shared them was a second copy of Dual Input on the same PC, with a stand-in for the sim that replayed a recording our fork had made there. The probe scored every aircraft within 3km that moved faster than 3 kt, 10 seconds at a time.

- **Three or four that close were moving at a time,** which gave 149 scores. Nine in ten were 0.25 or lower. For BeyondATC's own traffic, nine in ten of 486 were 0.38 or lower.
- **It ran at about 31 frames a second.** We haven't tried other frame rates.
- **An earlier replay made copies hitch.** In the first runs, they eased back as they stopped, and hitched now and then. Both came from the test. The stand-in moved its aircraft by their speeds, and overshot where the recording had them next. It also placed them only twice a second, as often as they're read, so now and then two readings in a row found one in the same place. Once it moved them along the recording every 100ms, both were gone.
- **Writing less didn't hurt.** Later that day, Dual Input wrote only the values that had changed since the last frame, and copies scored 0.15 to 0.17.

## What makes them smooth

On 2026-09-06, our fork replayed the same 4 minutes of traffic at San Francisco in different ways, with about 132 objects:

| How the copies were moved | Unevenness, median | Worst |
| --- | --- | --- |
| Given a position and speeds twice a second, with the sim moving them in between | 0.50 | 1.2 |
| Written 20 times a second, with the speeds of the newest reading | 0.52 | 1.0 |
| The same, but frozen | 1.65 | 1.7 |
| Written 20 times a second, with speeds that match the path | 0.36 | 0.9 |
| Written every frame, with speeds that match the path | 0.28 | 0.7 |
| **Written every frame, and frozen** | **0.17** | **0.17** |

[Freezing](../../parts/sim/freezing.md) stops the sim from moving an aircraft itself, so nothing works against what the program writes. But then the aircraft moves only when it's written. The sim ran at about 34 frames a second, so writing 20 times a second moved it in some frames and not in others.

It then tried reading the traffic less often, with the copies frozen and written every frame:

| Readings | Unevenness, median | Worst | What it means |
| --- | --- | --- | --- |
| Twice a second | 0.17 | 0.17 | All alike |
| Once a second | 0.15 | 0.5 to 0.75 | A copy sometimes stops and waits for a late reading |
| Every two seconds | 0.13 | 1.6 to 1.7 | Copies often stall, and run 2 seconds behind |

The median hardly changes, since a copy moves evenly between any two readings. What gets worse is the moment it runs out of them.

Sending only the readings that changed, as Dual Input does too, left it at about 0.18.

Dual Input took over the last row of the first table and the first of the second. [Why is shared traffic drawn a second behind?](../decisions/why-is-shared-traffic-drawn-a-second-behind.md) has the reasons, and why the writes now come from inside the sim.

## What it looked like

These are our fork's copies, as our test pilot saw them. From the gate, an aircraft being pushed back looked good on 2026-09-06, once the copies were frozen and written every frame. On 2026-09-08, with the traffic crossing the internet to a relay server and back to the same PC, they found the copies better than BeyondATC's own traffic.

## Not measured yet

- **Two pilots' PCs over the internet.** To settle it, run `reads.mjs`, the probe of 2026-11-15, on the PC that shows the copies in a shared flight.
- **Pushback, taxiing, and flight apart.** The scores mix whatever moved within 3km. The same probe would have to keep each aircraft's speed and height beside its score.
- **The sim's own AI traffic by itself.** With it, BeyondATC's, and multiplayer all on together, the median was 0.09 to 0.18, and the worst 1.86. The probe would have to run with BeyondATC closed and multiplayer off.

## Where to check

- **Dual Input's numbers:** `experiments/areas/traffic-atc/results/p03-sim-session-2026-11-15.txt`, where B3 is the replay without the hitches and A2 is BeyondATC alone. `jitter` in `experiments/areas/traffic-atc/p03-sim-session/reads.mjs` works the number out.
- **Our fork's numbers:** its `record/traffic-atc/docs/build/log.md`, under "Jitter measured, not eyeballed", "Baseline: BeyondATC's own traffic scores 0.56", "The change gate", and, for the relay, "Unreliable never crossed the relay". Its measure is `record/traffic-atc/tools/Traffic.Sim/MotionScore.cs`.

## History

- 2026-11-15: The comparison was with BeyondATC's 0.56 of 2026-09-06, which made copies three times as even as its own traffic. After its update, that's no longer so.
