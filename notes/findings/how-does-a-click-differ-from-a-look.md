---
title: How does a right click differ from turning the view?
about: [figures/hands]
date: 2026-10-03
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, a2a-aircraft-pa24 2.1.3]
code: [src/features/avatars/core/src/mouse.rs, experiments/areas/avatars/p20-click-calibrate.mjs]
---

A right click is quick and still, while a press that turns the view is held longer or moves the mouse. A program can tell them apart by that, but only once the button comes up.

In Microsoft Flight Simulator 2024 the right mouse button does both: a click works some controls, and holding it turns the view. We needed to tell them apart for the [hands](../../parts/figures/hands.md) of our figures, the simple people Dual Input draws for each pilot. A hand should go to what its pilot clicks, and stay home while they look around.

## What we measured

On 2026-10-03, in a parked A2A PA-24 Comanche, our test program took a right press as a click if it met three limits: up within 300ms, with the cursor moved under 5 pixels and the mouse under 20 counts. Counts are the mouse's own units, and on this mouse one moved the cursor by about a pixel. Our test pilot pressed the right button 16 times:

| Presses | Held | Mouse moved | What happened |
| --- | --- | --- | --- |
| 14 | Under 300ms | Under 20 counts | A hand came where each was pressed, 12 on the primer lever, among left clicks on it, and 2 on the left wall |
| 1 | 395ms | 46 counts | The view turned, and no hand came |
| 1 | 210ms | 34 counts | The view turned, and no hand came |

- **Time alone isn't enough.** One of the two turns took only 210ms, and its movement gave it away.
- **Only the release tells.** Until then, a click and the start of a turn look the same, so a hand for a right click can't come before the button is up.
- **The left button doesn't need this.** It doesn't turn the view, so a hand can go at the press. In the two runs before this one, the pilot made 169 left presses, 84 of them drags.

## How far to trust the limits

They work, but nothing shows they're the best ones. We chose them before the run, and its report sorts the presses by them, so it couldn't show a press they got wrong. The nearest turn was at 34 counts, well over the limit of 20.

It was also one pilot with one mouse. A mouse that reports finer movement gives more counts for the same movement of the hand, so a shaky click on one could pass 20.

The same limits ran in our later test programs, in the Baron 58P, the A220, and the A350, and the record names no press they got wrong. Dual Input uses them today: [Which presses bring a figure's hand?](../how-it-works/which-presses-bring-a-figures-hand.md#a-quick-right-press)

## Where to check

In `experiments/areas/avatars/results/`, `p20-click-calibrate-2026-10-03-09-04-10.txt` has the right presses, and the runs before it, `-08-58-04.txt` and `-09-01-22.txt`, the left ones. The two turns' times and counts are in the write-up, in [the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md), under 2026-10-03.
