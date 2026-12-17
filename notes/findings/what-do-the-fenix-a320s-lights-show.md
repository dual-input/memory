---
title: What do the Fenix A320's lights show?
about: [aircraft/fenix-a320]
date: 2026-11-09
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, fnx-aircraft-320]
---

What the aircraft's systems make of a switch, not where the switch is. The lights are the small ON and OFF captions in its pushbuttons. Turning battery 1 on, for example, lights the OFF caption of battery 2, if battery 2 is off.

So a Dual Input profile, the file that says how to sync an aircraft, should read the [Fenix](../../parts/aircraft/fenix-a320.md)'s switches and never its lights. Switch variables start with `L:S_`, and light variables with `L:I_`.

## What was measured

In MSFS 2024, with the aircraft parked:

| Change | What followed | Date |
| --- | --- | --- |
| Battery 1 on, `L:S_OH_ELEC_BAT1` | Battery 2's OFF light, `L:I_OH_ELEC_BAT2_L`, came on after 1.2s | 2026-10-05 |
| The same | The same light came on after 1.23s | 2026-11-09 |
| Battery 1 off again | The same light went out, within 0.3s | 2026-11-09 |
| Both batteries and the APU master on | The APU master's ON light, `L:I_OH_ELEC_APU_MASTER_L`, came on about a second later | 2026-11-09 |

The switch variables themselves usually took a write in about 130ms, and in 289ms at most. The APU is the small engine that powers the aircraft on the ground. Its light came on whatever order the switches were set in, so this aircraft can't show whether the order of a [catch-up](../how-it-works/how-does-a-catch-up-run.md) matters.

The likely reason for the battery result is that battery 2's light needs power. With both batteries off, it has none, though the external power light was on. Battery 1 supplies the power, and battery 2's button then shows that battery 2 is off. On 2026-10-05, the variable for battery 1's bus came on at the same moment as the light.

## What it shows

- **A light can belong to a different switch than the one that moved.** The first Fenix test profile read lights as if they were the switches. Battery 1's switch took the write, but the light the profile was waiting for didn't come on, and the pilot was told "Couldn't sync Battery 1". With a profile that read the switches, all 8 checks passed.
- **A light is slow.** At 1.2 seconds it comes close to the 1.5 seconds Dual Input allows before it reports a failure. [Why is a write checked after 1.5 seconds?](../decisions/why-is-a-write-checked-after-1-5-seconds.md) explains that limit, which was first chosen for this light.

The lights don't need syncing: each PC's Fenix works out its own from the switches.

Only these two lights were tested. Knobs work differently again: [How does the Fenix read its knobs?](how-does-the-fenix-read-its-knobs.md)

## Where to check

- 2026-10-05: `experiments/areas/sync/results/p02-stepped-writes-2026-10-05-19-37-47.txt`
- 2026-11-09, with both the failed and the passing profile: `experiments/areas/sync/results/2026-11-09-stage-14-session-reruns.txt`
