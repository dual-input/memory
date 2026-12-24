---
title: Which window is under the cursor when a pilot clicks over the sim?
about: [figures/hands, architecture/core/helper]
date: 2026-11-11
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, MSFS 2024 1.9.21.0, bksq-aircraft-baronpro 0.1.1]
code: [tools/sim/flight-model.ts, src/apps/core-helper/src/input/mouse.rs, src/apps/core-helper/src/input/windows_of.rs]
---

The sim's own, even with Steam's overlay open, since Steam draws that inside the sim's window. When another program's window lies over the sim, it's that program's, and for a moment Windows can still name the sim as the window in front. So a program that only asks which window is in front can take a click on another program for a click in the cockpit.

That matters for the [hands](../../parts/figures/hands.md) of our figures, the simple people Dual Input draws for each pilot, since a hand goes to what its pilot clicks. The [core helper](../../parts/architecture/core/helper.md), the small program that reads the mouse for Dual Input, asks only whether the sim's window is in front and the cursor within its area. Checking the window under the cursor too would stop [the wrong clicks](../items/a-click-on-a-window-over-the-sim-brings-a-hand.md), and we wanted to know first whether that would also swallow every click made with an overlay open.

## With Steam's overlay open

On 2026-11-11, in the Baron 58P, a script asked Windows for both windows 5 times a second. Meanwhile our test pilot opened Steam's overlay with Shift and Tab, clicked over the cockpit, and closed it.

**In the first session, all 34 reads gave the sim's window, both under the cursor and in front.** The pilot confirmed that the overlay had opened. So the check would let every click through. It also can't tell a click on the overlay from one on the cockpit.

**In the second session the pilot used other programs too,** which showed the case the check is for:

| Under the cursor | In front | Reads |
| --- | --- | --- |
| The sim | The sim | 53 |
| Another program | The same program | 22 |
| Another program | The sim | 4 |
| The sim | Another program | 2 |
| Windows' own desktop windows | Another program | 2 |
| Windows' own desktop windows | The sim | 1 |

In 5 of the 84 reads, the sim was in front while the cursor was over something else. A click then, anywhere within the sim's window, would have counted as the sim's.

## While a click changes the window in front

A click on another program's window takes the focus from the sim, but not at once. At the press the sim still reads as in front, and at the release it doesn't.

We found this on 2026-11-05 in the Baron 58P, on MSFS 2024 1.9.21.0. The helper then passed the mouse on only while the sim was in front, so Dual Input heard the press and never the release. The figure's hand stayed out until the next click, once for 38s. With left releases always passed on, a hand on a yoke button and one on a panel switch each let go within about 3s of a hold with Alt+Tab in the middle of it. [How does the helper read the mouse?](../how-it-works/how-does-the-helper-read-the-mouse.md#when-a-report-crosses) has the rule since.

## What neither check can tell

The sim draws its menus in its own window too. On 2026-11-05, each click on the top menu bar brought a hand for as long as the click, about 1s. The window under the cursor would still be the sim's there, so this check wouldn't help.

## Not known

Only Steam's overlay was tried. Another program's overlay may be a window of its own, and would then read as that program's (unverified).

## Where to check

- **The overlay:** `experiments/areas/flight-model/results/2026-11-11-stage-16-session-first-run.txt` and `2026-11-11-stage-16-session-second-run.txt`, from `overlay` in `tools/sim/flight-model.ts`. The second report marks its case as failed, because of the other programs.
- **The focus and the menus:** [the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md), under 2026-11-05. No raw result of those clicks was kept.
