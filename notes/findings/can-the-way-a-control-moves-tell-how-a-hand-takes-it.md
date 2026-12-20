---
title: Can the way a control moves tell how a hand takes it?
about: [figures/hands, figures/aircraft-model]
date: 2026-12-20
evidence: read in files
seen_on: [bksq-aircraft-baronpro 0.1.2, a2a-aircraft-aerostar600 1.1.2, fnx-aircraft-320 3.0.0.8462, inibuilds-aircraft-a350 2.0.0, inibuilds-aircraft-a380 1.0.8, synaptic-aircraft-a220 1.0.14]
code: [experiments/areas/avatars/p54-grips.mjs]
---

Mostly, yes. From how a control moves in the aircraft's 3D model, and how big it is, a few simple rules picked the same kind of control as its developer's name did for 1,093 of 1,249 controls, about 88%, in six cockpits. That's enough to choose whether a [figure's hand](../../parts/figures/hands.md) presses, flips, pinches, or grabs it.

## The rules

| How the part moves | What it is | How a hand takes it |
| --- | --- | --- |
| Slides under 15mm, or rocks about its own middle by less than 25° | A button | One finger presses |
| Tips about its foot, and reaches up to 6cm from it | A toggle, or a guard | One finger flips |
| Turns 25° or more about its own middle | A knob | Thumb and forefinger pinch |
| Reaches more than 10cm from what it turns about, tips and reaches more than 6cm, or slides 15mm or more | A lever or a big wheel | The whole hand grabs |

## How they did

| Aircraft | Parts that move | With a telling name | Agree |
| --- | --- | --- | --- |
| Fenix A320 | 1,031 | 548 | 93% |
| Baron 58 | 510 | 219 | 92% |
| Synaptic A220 | 626 | 113 | 89% |
| iniBuilds A380 | 943 | 122 | 85% |
| iniBuilds A350 | 887 | 101 | 77% |
| A2A Aerostar 600 | 301 | 146 | 69% |

Some of the misses are the name's and not the rules'. The Aerostar calls its autopilot's push buttons `SWITCH_AP_gs` and the like, though they only go in by 2.3mm, and the Baron's magneto "switch" is a key that turns 120°. Trays, visors, and the door's handle make up others, and no pilot needs those to look right. One is a real gap: a knob that also pulls out is two moving parts, and the one that slides reads as a button.

## What it doesn't show

- **About 3,000 of the 4,298 moving parts have no name that says what they are,** such as gauges' needles and parts numbered by their modeler, so nothing checked those.
- **One rule was added after the first run,** on the same aircraft: without the 10cm rule, throttles and trim wheels read as knobs, and 1,078 agreed. No aircraft was kept aside to test the rules on afterward.
- **It takes a model we can read,** so it says nothing for [an aircraft whose model we can't](../how-it-works/what-do-the-figures-do-when-a-pc-cant-read-the-aircrafts-model.md).
- **Nobody has seen a hand use it.**

The results are in `experiments/areas/avatars/results/p54-grips-2026-12-20-13-54-29.txt`, with examples of each kind of miss.
