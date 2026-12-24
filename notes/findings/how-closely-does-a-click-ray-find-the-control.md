---
title: How closely does a click's ray find the control?
about: [figures/hands, figures/aircraft-model]
date: 2026-10-04
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, a2a-aircraft-pa24 2.1.3, bksq-aircraft-baronpro 0.1.1, synaptic-aircraft-a220 1.0.10, inibuilds-aircraft-a350 1.2.6]
code: [src/features/avatars/core/src/ray.rs, src/engines/aircraft-model/src/frame.rs, experiments/areas/avatars/lib/pick.mjs, experiments/areas/avatars/p20-click-calibrate.mjs, experiments/areas/avatars/p22-exterior-hand.mjs]
---

Within 2mm in the cockpit and within 1cm on the aircraft's outside, with nothing to calibrate. That holds where our copy of the aircraft's 3D model has its parts where the sim draws them. Where a part has moved in the sim and not in our copy, the ray meets the wrong thing.

A click's ray is a line from the pilot's camera through the mouse cursor. We cast it into a model read from the aircraft's own files, and the first surface it meets is taken as the spot the pilot clicked. The hand of the pilot's [figure](../../parts/figures.md), the simple person Dual Input draws for each pilot, goes there. [How does Dual Input find the spot a pilot clicked?](../how-it-works/how-does-dual-input-find-the-spot-a-pilot-clicked.md) describes what we built on this.

All of it was measured with the aircraft parked, on 2026-10-03 unless a line says otherwise.

## In the cockpit

In A2A's PA-24 Comanche, a small yellow ball marked a known spot, and our test pilot clicked its center. They did 10 spots, from the left wall across the panel to the right wall and the overhead, then 4 more zoomed in, and 4 more in a wider window:

| Clicks | Field of view | Window | Off by (RMS) | Farthest from its spot |
| --- | --- | --- | --- | --- |
| 10 | 41.1° | 2401×1360 | 0.11° | 2mm |
| 4, zoomed in | 19.8° | 2401×1360 | 0.14° | 2mm |
| 4, fullscreen | 55.9° | 5120×1440 | 0.14° | 2mm |

One fixed rule gave all 18: the camera as [SimConnect reports it](what-does-simconnects-camera-reading-give.md), with its field of view taken as the view's height. We also let a program fit the rule to the clicks. It came back with the same signs, a scale of 1.000, and 0.05° in pitch, and the next best set of signs was 24.6° off. So no pilot has to calibrate anything for their screen.

**Testing a ray takes spots that are known beforehand.** An earlier test only compared the names of the parts each ray met, and picked a rule that took the field of view as the view's width. On the 18 clicks above, that rule was 12.7° off. It had still named the magneto switch and the starter five times each, because the Comanche's controls sit so close together that a wrong ray often passes near one.

## On the outside

In Black Square's Baron 58P, our test pilot got out and clicked five balls, on the nose, the tail, both wingtips, and the top of the fin, from 1.7m to 11.3m away. The camera can be read in two ways, and both work on foot:

| The camera's place, read | Off by (RMS) | Farthest from its ball |
| --- | --- | --- |
| In the world, as latitude, longitude, and altitude | 0.14° | 1cm |
| In the aircraft's own frame | 0.39° | 7cm |

**Pilots click from beyond an arm's reach.** When they then clicked freely, the pilot's own character stood 1.0m to 5.8m from the spot, with a median of 1.8m in one run and 2.6m in the other. Of 242 presses, 188 met the model. The record doesn't say what the other 54 were aimed at.

## Why the hit needs no correction

The model's own space is the frame the sim gives the camera in, so a point found in one can be used in the other:

| Aircraft | What we compared | Apart by |
| --- | --- | --- |
| Comanche | The two front seats, where the sim has them and where the model does | 8mm forward, 7mm up, 1mm sideways |
| Comanche | The camera, and the eye the aircraft's files give | 4mm |
| Baron 58P | The pilot's seat in the sim, and the right seat in the model, taking the cabin as symmetric | 3mm |
| A220-300 of Synaptic, on 2026-10-04 | The camera, and the eye the files give | 8mm |
| A350-900 of iniBuilds, on 2026-10-04 | The same, with the cockpit hung where the files attach it | 2.2cm |

The Comanche's reference datum is at 0, 0, 0, so its seats can't tell whether SimConnect counts from the model's origin or from that datum.

## Where it goes wrong

Both faults showed in the Comanche, with its model left as the files store it:

- **Parts that move.** The stored yokes blocked rays to the switches behind them. The throttle quadrant's levers are stored at one end of their travel, so rays to them met the base and the dash behind. Dual Input has since learned to [pose its copy](../how-it-works/how-does-dual-input-pose-an-aircrafts-model.md) before each cast, though not every part. [What does the cursor meet during a drag?](what-does-the-cursor-meet-during-a-drag.md) has what that leaves.
- **Instruments with models of their own.** The Comanche's GPS units are separate models attached to the cockpit, so rays to them met the panel behind.

## The control's name didn't work

We first tried to find the control by its input event, the sim's name for a control that a pilot works. The Comanche's files name one for each control, and we placed 103 of its 125 on a part of the model. The sim listed 318 input events, and none matched. The files say `SWITCH_avionics_master` where the sim says `SWITCH_AVIONICS_MASTER_TOGGLE`. That's why [a hand goes where the pilot clicks](../decisions/why-does-a-hand-go-where-the-pilot-clicks.md), whatever the control is called.

## In flight

None of the clicks above were made in flight. On 2026-11-17, in the 58P, our test pilot clicked one spot again and again, and we measured how far each click's hand landed from where it had at the stand (`experiments/areas/avatars/results/2026-11-17-stage-16b-session-first-run.txt`):

| When | How far off |
| --- | --- |
| In active pause | 1.3cm |
| Flying it themselves, at about 160 knots | 2.8cm |
| With ChasePlane, the add-on camera, turned off | 3.3cm |

For a PC whose aircraft follows another's, [where the camera reads](where-does-the-camera-read-on-a-following-pc.md) decides it.

## Where to check

In `experiments/areas/avatars/results/`:

- `p20-click-calibrate-2026-10-03-08-41-26.txt`: the 18 clicks. The test program stopped at a bug in its report, so the numbers come from replaying the recorded clicks with the bug fixed.
- `p19-click-hand-2026-10-03-08-13-37.txt` and `p19-click-hand-2026-10-03-08-26-59.txt`: the earlier test, by the parts' names.
- `p18-hand-controls-2026-10-03-07-41-44.txt`: the seats, and the names that didn't match.
- `p22-exterior-hand-2026-10-03-11-12-06.txt`: the balls outside. In the run before it, `p22-exterior-hand-2026-10-03-11-06-55.txt`, the pilot didn't aim at the balls, so only its free clicks count.
- `p26-a220-figure-2026-10-04-15-02-35.txt` and `p27-a350-figure-2026-10-04-16-05-53.txt`: the frames of the A220 and the A350.

The write-ups are in [the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md), under 2026-10-03 and 2026-10-04. The Baron's 3mm is only there.
