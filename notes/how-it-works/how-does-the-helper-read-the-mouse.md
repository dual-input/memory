---
title: How does the helper read the mouse?
about: [architecture/core/helper]
date: 2026-11-05
code: [src/apps/core-helper/src/input/mouse.rs, src/apps/core-helper/src/input/windows_of.rs, src/apps/core-helper/src/input.rs, src/apps/core-helper/src/main.rs]
---

Through Raw Input, while the figures' mouse want is on. The figures are the pilots' bodies Dual Input draws in the cockpit, whose hands reach for what a pilot clicks ([figures](../../parts/figures.md)). The helper registers the mouse with Raw Input in sink mode, into the same hidden window that reads keys and buttons ([how it reads a key or button](how-does-the-helper-read-a-bound-key-or-button.md)). It reports the left and right buttons' presses and releases, each notch of the wheel, and at most one move every 16ms while the left button is held. Each comes with the cursor's place in the sim's main window and that window's size. What a figure does with a click is the figures' to say, which moves here later ([move how the figures work](../items/move-how-the-figures-work.md)). This note covers what the helper reads and what crosses to the core.

## What crosses

Each report carries the cursor's place in the client area of the sim's main window, the part inside its frame and title bar, and that area's width and height in pixels. The place runs from −1 to 1, right and up, so the top-left pixel is −1, 1 and the centre 0, 0 (`place` in `input/mouse.rs`). `tools/profile-author`'s `screen.rs` reads the cursor the same way, so the two change together.

- **Presses and releases** of the left and right buttons. The middle button crosses nothing.
- **The right release's counts.** A right release also carries how far the mouse moved while the button was held, in the mouse's own counts: the straight-line length of each report's move, summed and rounded, as our probes' `experiments/tools/mouse.mjs` sums them. A move reported as an absolute place, which a tablet or a remote desktop sends, counts nothing. The figures use the counts to tell a right click from a drag that turns the view.
- **Wheel notches.** A high-resolution wheel turns less than a notch at a time, so the helper adds its turns up and reports each whole notch of 120 of Windows' units, with its sign.
- **Moves,** only while the left button is held, and at most one every 16ms. A move is checked as a mouse report arrives, so a mouse that stops moving reports no more.

## The sim's main window

The sim's main window is the top-level window of class `AceApp` whose title starts `Microsoft Flight Simulator 2024`. A popped-out display, one of the cockpit's screens moved into a window of its own, is an `AceApp` window of the same process, so the class alone can't tell them apart (measured on MSFS 2024 1.8.16.0). The helper finds the main window by class and title, so it needs nothing from the core to find it (`input/windows_of.rs`). While it has none, it looks again at most once a second, since a mouse can report 1,000 times a second.

## When a report crosses

As the code has it now (`crosses` in `input/mouse.rs`, `place_if_in_front` in `input/windows_of.rs`):

| Report | Crosses when |
| --- | --- |
| A left release | Always, whatever is in front |
| A move, or a right release | The sim's main window is itself in front |
| A left or right press, or a wheel notch | The main window is in front, and the cursor is inside its client area |

- **The main window itself.** A click in a popped-out display, or in another program, crosses nothing but its left release.
- **Why a left release always crosses.** A click that takes the focus from the sim reads as in front at its press and not at its release. When only clicks with the sim in front crossed, the press crossed and the release didn't, and the figure's hand stayed out until the next click, once for 38s (MSFS 2024 1.9.21.0, 2026-11-05). A left release with the sim behind crosses at 0, 0, with a size of 0 by 0.
- **Why a press needs the cursor on the window.** The sim's window can be in front while the cursor is on another monitor, and a press there is a click that's about to take the focus away.
- **What the check can't tell.** The helper reads which window is in front and where the cursor is, at the moment it handles the report. So a press on another program's window lying over the sim's area, the press that brings that window to the front, may still read as the sim's (inference from the code).

## Physical pixels

The helper declares itself aware of each monitor's DPI before it makes any window (`SetProcessDpiAwarenessContext` in `src/apps/core-helper/src/main.rs`). So on a monitor scaled above 100%, the cursor's place and the window's size are both in physical pixels. At 150% on 2026-10-23, the client area's top-left and bottom-right pixels crossed as −1, 1 and 0.997, −0.997. A first try had clicked 6 rows short of the bottom, in a window the desk tool had sized at 1,280 by 726 pixels where it expected 720; the helper's −0.981 was right for that row, and the desk tool now reports its client area's real size.

## Measured

- **At the desk, 2026-10-22,** with windows of the desk tool standing in for the sim's, at 96 DPI: only clicks in the main window crossed, the top-left pixel as −1, 1 and the bottom-right as 0.998, −0.997.
- **At 150%, 2026-10-23:** as above.
- **In the sim, 2026-10-23:** a click in the main window crossed with its place, −0.810, 0.742, and a click in a popped-out display crossed nothing. That was before left releases always crossed.
- **In the sim, 2026-11-16,** at KSFO in the Black Square Baron 58P: a click in the main window crossed at −0.341, 0.214, and a click in a popped-out display crossed its two left releases alone, each at 0, 0. The run's check, older than the rule, still expected nothing and failed. `tools/sim/core-helper.ts` now lets them cross.

Results: `experiments/areas/core/results/2026-10-22-stage-6-bench-and-desk.txt`, `experiments/areas/core/results/2026-10-23-stage-6-session.txt`, and `experiments/areas/core/results/2026-11-16-stage-18-helper-session.txt`.
