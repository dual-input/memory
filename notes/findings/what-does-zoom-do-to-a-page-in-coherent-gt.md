---
title: What does zoom do to a page in Coherent GT?
about: [sim/coherent-gt]
date: 2026-12-17
evidence: measured
seen_on: [the SDK's CoherentGT Debugger, MSFS 2024 1.9.21, MSFS 2024 SunRise 12.2.282174.999]
code: [src/packages/ui/src/lib/root.tsx, src/platform/efb-shell/src/session/fold-room.ts, src/platform/efb-shell/src/session/session-tab.tsx, src/packages/signature/src/signed.tsx, src/packages/crew/src/ready.tsx]
---

The CSS `zoom` property scales a whole page with sharp text, and inside it every offset, rect, scroll, and move reads in the page's own units, so code written for one size runs unchanged at any other. Only a mouse event's position, and hit testing, stay in the window's pixels. Its costs are small but real: a line of 1px vanishes below a zoom of 1, a height reads back a pixel or two off, an `svg` sized only by its attributes doesn't take the zoom, and text sits on whole pixels.

Coherent GT is the browser engine the sim draws its pages with ([Coherent GT](../../parts/sim/coherent-gt.md)). We measured this while choosing how to fit Dual Input's [EFB app](../../parts/efb-app.md) to the three sizes of the sim's tablet, first in the SDK's CoherentGT Debugger, a copy of the engine that runs our pages with no sim, then in the sim's own EFB. What we built on it is in [why the EFB app scales with zoom](../decisions/why-does-the-efb-app-scale-with-zoom.md).

## Three ways to scale text

In the debugger, p24 drew the same card three ways at scales of 0.72, 0.884, 1.056, and 1.225 (2026-11-01, `experiments/areas/interface/results/p24-efb-scale-2026-11-01-15-17-29.txt`):

| Way | Text | Words wrap |
| --- | --- | --- |
| `transform: scale()` | Blurred at every scale: the engine draws text at its unscaled size and resamples it | As at 1 |
| Every size written through `calc()` around a variable, as the EFB's own stylesheet sizes itself | Sharp | Alike with `zoom` |
| `zoom` on the root | Sharp | Alike with `calc()` |

So a transform suits a motion, but not text at rest.

## What reads and moves in which units

With `zoom` on a root at 0.884 and at 1.225, read in the root's units (the `p24-efb-scale-zoom-*` files):

- **Layout reads as the CSS wrote it,** within a unit: `offsetLeft`, `offsetWidth`, `getBoundingClientRect()`, computed `left`, and `scrollTop`. A box written 50px wide reads 49 offset and 49.8 by rect, and `scrollTop` set to 60 reads 59 or 60.
- **Motion moves in the root's units:** `translateX(50px)` moved a box 50 units, 61px on screen at 1.225, and `-webkit-sticky` stuck a box 10 units below its scroller's top.
- **A mouse event reads in the window's pixels:** a real click on a box's middle at 125 units read `clientX` 111 at 0.884 and 153 at 1.225. Code that places something at the cursor divides by the zoom, as the kit's `mouseIn` does (`src/packages/ui/src/lib/root.tsx`).
- **Real input lands:** a real click and a real wheel posted to the window reached the right element at each zoom, and every live part of our kit's page, its select, popover, confirm, dialog, and toasts, took real clicks at 1, 0.884, and 1.225 with each popup against its anchor.

## Hit testing in the sim's EFB

In the sim's EFB, at the three tablet sizes in a 1,844 by 1,316 window, the root laid out 516 by 729 or 730 of its units at zooms of 0.866, 1.041, and 1.203, as in the debugger (MSFS 2024 1.9.21, 2026-11-01, `p24-efb-scale-efb-2026-11-01-16-27-54.txt` and `16-32-51.txt`).

- **A rect times the zoom is where the element is on screen.** At 0.866 the root's rect read 81.96 for a view whose left edge sat at 71 window pixels.
- **`elementFromPoint` takes window pixels.** At a button's rect it found nothing, or whatever lay there, and at the rect times the zoom it found the button, at all three sizes. At Small it found the switch, the select, the field, and the slider each at its own place.
- **A pilot's real presses arrived as clicks,** 17 of them, 9 on our buttons (`p24-efb-scale-press-2026-11-01-16-49-26.txt`).

## Hairlines, and an `svg` of 1px

Below a zoom of 1, a 1px height and the spread of a 1px `box-shadow` both round down to nothing, while a border keeps its pixel (debugger, 2026-11-01). So the kit's hairlines are borders, and its root sets `--hair` to `1 / zoom` px, the length of one real pixel, which `ring-1` and the 1-pixel nudge of a press take (`src/packages/ui/src/lib/root.tsx`, `src/packages/ui/palette/palette.ts`).

An `svg` of 1px by 1px rounds down the same way, and then draws nothing, even with `overflow: visible`. The stroke under a signature sat in one, and at 0.866, a Small tablet's zoom, it vanished, while at the debugger's own 1.04 it drew, which is where we'd looked before (debugger, 2026-12-16). With the `svg` as wide as the name and as tall as its letters, it drew at both. So an `svg` gets about the size of what it draws (`src/packages/signature/src/signed.tsx`).

## Heights that read back off

On a zoomed page the engine reads heights back in whole pixels, so a height can differ from what was set, or from what it read a moment ago:

- **A height set on an element reads back a pixel short at every zoom but 1,** and at times two at 0.866, for each of the 301 heights from 100px to 400px at the three tablet sizes (sim's EFB, SunRise 12.2.282174.999, 2026-12-17).
- **The same content reads a pixel longer or shorter** once something around it changes size, such as room added under a list.
- **A scroll can stop a whole pixel short** of where it's asked to go, as a short list's scroll did on a Small and a Medium tablet.

So a size set from a reading it changes itself may never settle. Two did, after every render: the room under the preflight checklist, which went between two sizes such as 252px and 251px for good at about 1 length of list in 10 on a 575px-wide tablet, and the height of the side the session card turns away from, which went down a pixel each render. React gives up after 50 renders in a row and takes the whole app off the screen, which is how the app [went black in preflight](../changes/2026-12-17-the-efb-app-went-black-in-preflight.md).

The share of list lengths that never settled grew with the zoom, for a fold of 260px over 811 lengths, on a copy of the box in the same page:

| Zoom | Tablet | Lengths that never settled |
| --- | --- | --- |
| 0.866 | Small | 0 |
| 1.041 | Medium | 31 |
| 1.114 | The one in the flight that went black | 73 |
| 1.203 | Large | 128 |
| 1.37 | None we know of | 188 |

What works is to treat a pixel as noise: the room grows at once and shrinks only for more than a pixel (`roomUnder` in `src/platform/efb-shell/src/session/fold-room.ts`), the turning side is measured once (`src/platform/efb-shell/src/session/session-tab.tsx`), and a scroll within 1.5px of the fold's end counts as its end.

A transition hid the second loop, since a height in transition read the same twice in a row. With Reduce motion on there's no transition, and it showed.

## An `svg` sized by its attributes

Under a zoom, an `svg` given its size only by `width` and `height` attributes lays out at its unzoomed size, while one sized in CSS takes the zoom. That holds with our kit's `width: auto` and `height: auto` on every `svg`, which it sets against [the EFB's own `svg` rule](what-do-the-sims-stylesheets-set-around-our-pages.md) (MSFS 2024 and the debugger, 2026-11-23).

The banner's countdown showed it: under the banner's zoom of 1.2179, the ring's box read 27.9 by 27.9 of the root's units, 34px on screen, while its `svg`, with attributes of 28, read 23.0 by 23.0, 28px on screen. Pinned to the box's edges, the smaller `svg` sat in its top-left corner, so the ring drew 3px up and left of the seconds centered in the box. With `width: 28px` and `height: 28px` in its style too, the `svg` filled the box and the two centers matched to the pixel. A Lucide icon sized by a class took the zoom as well.

At a Large tablet's 1.203, four more of our drawings laid out at their attributes' size over the zoom, the figure's body at 106.4 of 128 among them, so the figure drew small in its card's corner. So every `svg` of ours that has to match a box gives its size in CSS (`src/packages/crew/src/ready.tsx`, and the figure's drawings in [how the app draws the pilots' figures](../how-it-works/how-does-the-app-draw-and-move-the-pilots-figures.md)).

## Text on whole pixels

The engine places text on whole pixels, while shapes draw smooth at fractional positions. With the ring fixed, the countdown's digit still sat 0.5px to 1px above the ring's center at zooms from 0.866 to 1.2, and centered at 1.217, measured to the half pixel in the debugger, though Geist SemiBold's metrics center a digit in its 16px line to within 0.1px. None of a taller line, a `top` of 0.5px, or 1px of top padding centered it at every zoom, so we left it, since on the 1,440-line screen where it was seen, the banner's zoom of 1.218 shows it centered (2026-11-23).

## Faded text

Text inside an element with `opacity` below 1 sometimes drew wrong at a scale of 0.72: under `zoom` it lost its bottom edge at some positions, under `calc()` it drew a ghost line above, and a column at 1:1 with no scaling did the same. At 1.225 all three drew clean (debugger, 2026-11-01, the three `p24-efb-scale-opacity-*` pictures, from `experiments/areas/interface/p24-efb-scale/opacity.mjs`). So it doesn't follow from `zoom`, and we don't know what it follows from.

## Left open

- Whether faded text glitches in the sim's own build of the engine. A picture of the sim's window is scaled down too far to show it.
- What `zoom` costs a frame.

## Where to check

In `experiments/areas/interface/results/`: the three ways in `p24-efb-scale-2026-11-01-15-17-29.txt`, the units and input in the three `p24-efb-scale-zoom-*` files, the sim's EFB in `p24-efb-scale-efb-2026-11-01-16-27-54.txt` and `16-32-51.txt`, and the pilot's presses in `p24-efb-scale-press-2026-11-01-16-49-26.txt`. The probes are in `experiments/areas/interface/p24-efb-scale/`. The heights that never settled, the `svg` of 1px, and the countdown's ring were read through the sim's inspector and in the debugger, with no file of their own.
