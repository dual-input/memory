---
title: What sets the A350's heading?
about: [aircraft/a350]
date: 2026-10-05
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, inibuilds-aircraft-a350]
code: [experiments/areas/sync/p04-a350-heading.mjs]
---

The aircraft's own dial does: the variable `L:INI_HEADING_DIAL`. A heading written there stays. A heading sent to the sim's standard autopilot shows for at most 4 frames, because the iniBuilds A350 puts its dial's value back over it.

So an A350 profile, the file that tells Dual Input how to sync the aircraft, should write the heading to the dial. The sim's standard heading, `A:AUTOPILOT HEADING LOCK DIR`, is safe to read but not to write.

## What was measured

On MSFS 2024 on 2026-10-05, with the A350 powered on a runway and both values read every frame. The dial was written in one run, and the other steps were done in three:

| What was sent | The dial | The sim's standard heading |
| --- | --- | --- |
| `K:HEADING_BUG_SET` to 93 | Didn't move | Showed 93, then went back 1 to 4 frames later |
| `K:HEADING_BUG_SET` to 142 and 41 in one frame | Didn't move | Showed 41, then went back within 2 frames |
| `K:HEADING_BUG_INC` | Didn't move | Didn't move |
| `L:INI_HEADING_DIAL_UP_COMMAND` set to 1 | Moved 1° after about 2 frames | Followed within 1 frame |
| `L:INI_HEADING_DIAL` set to 93, 271, then 0 | Took each value and kept it | Followed 2 to 3 frames later |

`L:INI_HEADING_DIAL_DN_COMMAND` turned the dial back the same way. The aircraft sets each command back to 0 once it has acted on it.

## What it shows

- **The standard heading is a result, not a setting.** The aircraft copies its dial into it, so a value written there can't last. This is an example of why a profile should [write the cause of a change](../decisions/why-do-changes-cross-as-values.md).
- **Reading too soon misleads.** For a frame or more, the standard heading shows the value sent, as if it had worked. An earlier test that day counted it as working for that reason.
- **It isn't a lack of power.** When that earlier test also saw the heading go back, we blamed the A350's battery switches, which read off. It goes back with the aircraft powered too.
- **Write the heading as one value, not as steps.** The dial speeds up as it turns: ten up commands moved it 30°. [How fast does the A350 take commands?](how-fast-does-the-a350-take-commands.md) has the details.

## What isn't known

- **How it behaves in flight.** The aircraft was on the ground, and nobody checked that the autopilot then turns to a heading written to the dial.
- **Whether the speed and altitude dials work the same way.** The aircraft has similar names, such as `L:INI_AIRSPEED_DIAL`, but they're untested.

## Where to check

The test is `experiments/areas/sync/p04-a350-heading.mjs`. Its three reports are in `experiments/areas/sync/results/`, named `p04-a350-heading-2026-10-05-*`. The run ending in `20-04-47` is the one that wrote the dial.

More on this aircraft: [A350](../../parts/aircraft/a350.md).

## History

- 2026-10-05: An earlier test the same day read the stock heading going back as the aircraft being unpowered. It does so powered too.
