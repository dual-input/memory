---
title: How fast does the A350 take commands?
about: [aircraft/a350, sync/engine/writes]
date: 2026-11-09
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, inibuilds-aircraft-a350]
code: [experiments/areas/sync/p02-stepped-writes.mjs]
---

The iniBuilds A350 takes at most one command every 2 frames of the simulator. Commands sent faster than that are lost, so Dual Input has to space them out.

A command here is a variable, such as `L:INI_BARO1_INC_COMMAND`, that the cockpit sets to 1 to turn a knob by one click. The aircraft's own code notices the 1, turns the knob, and sets the variable back to 0.

## The barometer knob

Each command should move the captain's barometer setting by 1 hPa.

| Commands sent | It moved | Measured |
| --- | --- | --- |
| 2 in one frame | 1 hPa | 2026-10-05 |
| 10, one every frame | 5 hPa, one step every 2 frames | 2026-10-05 |
| 11, one every 150ms | 11 hPa | 2026-10-05 |
| 10, one every 2 frames | 10 hPa, in 882ms | 2026-11-09 |

The tests on 2026-10-05 ran at 31 frames a second, where 2 frames last about 65ms. The last test ran during a Dual Input session in the sim.

## The heading knob

The heading knob also kept up with one command every 2 frames, but it speeds up as it turns. Ten commands moved the dial by 1, 1, 2, 2, 3, 3, 4, 4, 5, and 5 degrees, 30 in all. Ten the other way, one every 3 frames, brought it back through the same steps (2026-10-05).

## What it shows

- **Dual Input's usual pace is too fast here.** It sends one step a frame unless a profile says otherwise, and the A350 would lose every other step. An A350 profile needs `pace: 2 frames` under `aircraft`.
- **Heading can't be synced by counting commands,** because a command isn't always one degree. A value written straight into the dial, `L:INI_HEADING_DIAL`, stays there, so one write does it. See [what sets the A350's heading](what-sets-the-a350s-heading.md).

The likely reason for the lost commands is that a second 1 changes nothing while the first is still waiting to be noticed. That's inferred from the readings, not confirmed.

## What isn't known

- **Whether the limit is really 2 frames, or a length of time.** The lost commands were seen only at 31 frames a second, and the frame rate of the last barometer test wasn't recorded.
- **Whether other A350 controls have the same limit.** Commands were lost only on the barometer knob. The heading knob was never sent them faster than one every 2 frames, and no other control was tried.
- **How slowly the heading knob must be turned to stay at 1 degree a command.** Single commands moved it 1 degree, and gaps longer than 3 frames weren't tried in a row.

## Where to check

The results are in `experiments/areas/sync/results/`: `p02-stepped-writes-2026-10-05-19-37-47.txt` for the barometer and `p04-a350-heading-2026-10-05-20-04-47.txt` for the heading. The test of 2026-11-09 is in `experiments/areas/sync/results/2026-11-09-stage-14-session-reruns.txt`.

[What does each form of write send?](../how-it-works/what-does-each-form-of-write-send.md) explains how steps and their pace work.
