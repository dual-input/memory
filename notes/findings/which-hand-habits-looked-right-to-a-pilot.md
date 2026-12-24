---
title: Which hand habits looked right to a pilot?
about: [figures/hands]
date: 2026-10-04
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, a2a-aircraft-pa24 2.1.3, bksq-aircraft-baronpro 0.1.1, synaptic-aircraft-a220 1.0.10, inibuilds-aircraft-a350 1.2.6]
code: [src/features/avatars/core/src/hands.rs, src/features/avatars/routines/src/ease.rs, experiments/areas/avatars/p21-yoke-hands.mjs, experiments/areas/avatars/p25-figure-hands.mjs, experiments/areas/avatars/p27-a350-figure.mjs]
---

One hand stays on the yoke while the other works through a run of clicks, and a hand that's needed for a click leaves the yoke at once. A yoke button is pressed with the thumb, without letting go. How long a hand should stay out before it goes home came out differently in two aircraft.

These are the [hands](../../parts/figures/hands.md) of our figures, the simple people Dual Input draws where the other pilots are. Our test pilot clicked around the cockpit on 2026-10-03 and 2026-10-04, watched the hands follow, and said what looked wrong. So the verdicts are one person's eye, and only the counts and times are measured. [Why do the hands follow a pilot's habits?](../decisions/why-do-the-hands-follow-a-pilots-habits.md) is what we decided from them.

## What the pilot said

| What the hands did | Verdict | Seen in |
| --- | --- | --- |
| Sat on the point the aircraft marks for them | Inside the yoke | Baron 58P |
| Sat on the surface of the yoke's horn | No fault raised | Baron 58P |
| Swapped the yoke for a thumb press on the other horn | A fault: the holding hand let go, then took the yoke back | Baron 58P |
| Kept hold for 0.3s before leaving the yoke to click | Wrong: the switch had moved while the hand was still on the yoke | Baron 58P |
| Stayed as they were through a run of clicks | Felt right | Baron 58P |
| Stayed 0.5s on the spot after a click | A little long | A2A PA-24 Comanche |
| The same rules mirrored, for a figure in the right seat | Looked good, parked and in flight, except that some part of it missed a frame now and then | Baron 58P, at up to 185 kt over the ground |

The 0.3s overlap was the pilot's own idea, since someone passing a thing from hand to hand takes it with the new hand first. It stayed for a hand going home to the yoke, where no switch is waiting.

## How often the hands swap

A click on the holding hand's side of the wheel needs that hand, so the other takes the yoke. In the Baron 58P:

| Rule | Clicks, without thumb presses | Swaps |
| --- | --- | --- |
| Home after every click, first run | 37 | 16 |
| Home after every click, mostly on the left of the panel | 17 | 16 |
| Home 2s after the last click | 115 | 9 |
| The same, for a figure in the right seat | 164 | 14 |

With the 2s, each of the 9 swaps came with the first click after a pause, or with a click on the other side of the wheel. All 8 presses with the right thumb left the yoke in the left hand.

## How quickly a hand should come and go

In the Baron, a released hand stayed 0.25s on its spot, hovered 5cm off it, and went home 2s later, and the hands felt right. A day later, with a figure holding the right sidestick in Synaptic's A220, the pilot found the same times far too long, and the 5cm far too far.

They then tuned them by eye in the iniBuilds A350, parked, in seven runs of 49 minutes in all. The test program reread its settings whenever they changed. What the pilot said on the way:

- **A straight way back was too linear.** So the hand's path sags a little.
- **A slow start and a slow stop looked uncanny,** though that's how people really reach. On a figure of balls and sticks, a snap looks right. So a hand going home leaves at full speed and slows into place.
- **On a stick, the hand should sit half inside the grip,** so it looks like it's holding it.

The last run had these settings:

| | Value |
| --- | --- |
| On the spot after a release | 150ms |
| Then hovering | 500ms, 1.5cm off the spot |
| Reaching out | 95% of the way in 0.15s |
| Going home | 0.3s from 60cm or more away, less from nearer, sagging 6cm |
| The hand on the stick | Its center on the grip's surface |

Dual Input uses these times today, but [its way home isn't quite the one that was tuned](../items/a-hands-way-home-isnt-the-one-our-pilot-tuned.md):

| | As tuned | In Dual Input |
| --- | --- | --- |
| Which way it sags | Down, and in toward the body | Straight toward the shoulder |
| A short way takes | Less than 0.3s, down to a third of it | 0.3s |
| A short way sags | At most 30% of its length | 6cm |

It has no rules for a sidestick yet. On a yoke, the hand's center sits one hand's radius, 3.8cm, out from the horn.

**The shorter times send the hands home more often:** after 58 of the last run's 142 clicks, against 18 of 175 in the A220 with the 2s.

## What this doesn't tell

- **No verdict on the final values was written down.** They're the ones the tuning ended on. The earlier verdicts are in the test program's comments, and mostly don't say which run they came from. The first three A350 runs didn't print their settings, so what those ran is unknown.
- **Why the two sets differ.** Neither ran in the other's aircraft. It could be the sidestick, the cockpit, or a pilot who had by then watched the figure for longer.
- **What a press on the yoke's wheel should do.** The test rules took any press on the figure's own yoke for a thumb on a button. In the right seat, all 3 such presses were on the bare wheel. Dual Input treats that as a grab.
- **Whether the first sidestick rules were right.** The outboard hand held the stick and let go only for a click on its own side. The record names no fault with them, and no praise either.

## Where to check

In `experiments/areas/avatars/results/`:

- **The Comanche:** `p20-click-calibrate-2026-10-03-08-47-25.ndjson`.
- **The Baron's yoke:** the five `p21-yoke-hands-2026-10-03-*.txt`, in order: the first run, the horn's surface, the thumbs, the thumb's fix, and the run of clicks.
- **The right seat:** `p25-figure-hands-2026-10-03-15-04-36.txt`.
- **The A220:** `p26-a220-figure-2026-10-04-15-02-35.txt`.
- **The A350:** the seven `p27-a350-figure-2026-10-04-*.txt`. The verdicts are in the comments of `experiments/areas/avatars/p27-a350-figure.mjs`.

What the pilot said in the other aircraft is in [the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md), under 2026-10-03 and 2026-10-04.
