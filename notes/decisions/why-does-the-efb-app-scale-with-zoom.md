---
title: Why does the EFB app scale with zoom?
about: [efb-app]
date: 2026-12-17
rests_on: [what-does-zoom-do-to-a-page-in-coherent-gt, what-size-is-an-efb-apps-page]
code: [src/platform/efb-shell/src/view.ts, src/packages/ui/src/lib/root.tsx, src/platform/efb-shell/src/frame.tsx]
---

The EFB app sets the CSS `zoom` property on the kit's root to fit the tablet, because it scales the page with sharp text and leaves every size and motion in our code as written. A transform blurred the text, and the other way that stayed sharp, writing every size through `calc()`, would have needed every number in our code to go through a helper.

The EFB, the sim's tablet, comes in three sizes, Small, Medium, and Large, which a pilot picks in the EFB's own Settings app, and turns between portrait and landscape. Its document reports a device pixel ratio of 1 whatever the size, so a bigger tablet draws our page bigger only if we say so. The sim's own apps do grow with it: the EFB's stylesheet sizes itself from a base 516 wide.

## How it fits

- **The layout flexes** to the view it gets, so nothing is fixed to the frames' 516 by 716, the size every screen was first drawn at.
- **The scale is the tablet's shorter side over 516** (`useViewSize` in `src/platform/efb-shell/src/view.ts`). It reads the shorter side from `PanelSize`, the app area the EFB publishes, dock included. Turning the tablet swaps its sides and keeps its scale, so a turn never changes how big the page draws. In one window the three sizes gave 0.866, 1.041, and 1.203 (measured on MSFS 2024 1.9.21, 2026-11-01, `experiments/areas/interface/results/p24-efb-scale-efb-2026-11-01-16-32-51.txt`).
- **The kit's root takes that one number** (`Root` in `src/packages/ui/src/lib/root.tsx`) as its `zoom`, so a pixel in our code is a pixel of the frames at every size. The view's width and height, in those units, go to every page through the shell, so a page that measured itself measures again when they change.
- **The status bar.** The EFB's own bar of notifications and the date draws over the top of the view, 25px tall at Small, so the app starts below it, measuring the bar each time the scale changes. That leaves about 700 of our units for the app's height, against the frames' 716, and pages scroll a little sooner.
- **A mouse event's position** is the one thing that still reads in the window's pixels. The kit's `mouseIn` divides it by the root's scale. In the sim, a hit test at a button's rect found nothing, and at the rect times the zoom found the button (in `p24-efb-scale-efb-2026-11-01-16-32-51.txt`).
- **Hairlines.** A line 1px high, or a 1px shadow, rounds down to nothing below a scale of 1. So a hairline is a border, or takes `--hair`, the length of one real pixel at the root's scale, which the root sets as `1 / scale` px.

The app follows the tablet through each thing the EFB says as it changes: window `resize` events, our app coming back on screen, and `PanelSize` itself, measuring again 150ms after the last of them, since the EFB takes up to 80ms to lay out. `PanelSize` joined them when the app [showed too big on the world map](../changes/2026-12-17-the-efb-app-fits-on-the-world-map.md).

## Why the scale follows the tablet

So a pilot's choice of size means the same in our app as in the sim's own. A Small tablet draws the same page smaller, text the frames write at 14px coming out at about 12px. We chose that over text of one size at every scale, which would have given more room on Large, and over the sim's own text size, which would have given less room at every size.

## Why `zoom`

- **A transform blurs text.** In the SDK's CoherentGT Debugger, which runs our pages in the sim's browser engine with no sim, `transform: scale` blurred text at every scale tried, and `zoom` and `calc()` both drew it sharp (measured 2026-11-01, `experiments/areas/interface/results/p24-efb-scale-2026-11-01-15-17-29.txt` and the three `p24-efb-scale-zoom-*` files beside it).
- **Under `zoom` everything reads in the frames' units.** Offsets, rects, `scrollTop`, and a `translateX` all read and move in them, so the frames' motion carried over with no number changed (same runs).
- **`calc()` would need a helper on every number.** Every size and motion in our code would be written as `calc(Npx * var(--scale))`, as the EFB's own stylesheet sizes itself, and one that missed the helper would go wrong only at another scale.

In the sim's own EFB, `zoom` laid out and hit-tested as in the debugger (measured on MSFS 2024 1.9.21, 2026-11-01, `p24-efb-scale-efb-2026-11-01-16-27-54.txt` and `16-32-51.txt`), and 17 real presses, 9 of them on our buttons, each arrived as a click (`p24-efb-scale-press-2026-11-01-16-49-26.txt`). If the EFB had differed, `calc()` was the fallback, through a step on the built stylesheet.

## Landscape

Landscape has no layout of its own. Its view is the portrait view turned on its side, about 696 by 433 of the EFB's units against 468 by 660 (measured on MSFS 2024, 2026-10-30, `experiments/areas/interface/results/p21-efb-landscape-2026-10-30-17-36-53.txt`), and the flexing layout keeps it usable until a design for it, which waits until after the portrait build.

## What it costs

- **A height can read a pixel or two off** on a zoomed page, since the engine rounds it. One size the app set from a height it changed itself [turned the app black in preflight](../changes/2026-12-17-the-efb-app-went-black-in-preflight.md).
- **Code that reads a mouse event's position** has to remember `mouseIn`.

## History

- 2026-12-17: The app followed only window `resize` events and its coming back on screen. Opening the EFB on the world map fires neither, so after a flight ended with our app open, it kept the size of the closed EFB's wider page and showed 15% too big.
