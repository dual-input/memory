---
title: What size is an EFB app's page?
about: [sim/efb]
date: 2026-12-17
evidence: measured
seen_on: [MSFS 2024 1.9.21, MSFS 2024 SunRise 12.2.282174.999, "MSFS 2024, version not recorded, on 2026-10-30"]
code: [src/platform/efb-shell/src/view.ts]
---

An EFB app's view is about 468 by 660 of the EFB's own units in portrait and 696 by 433 in landscape, at each of the tablet's three sizes, which is 456 to 632 pixels wide in portrait in one window. The EFB's status bar draws over the view's top 25px or so. An app hears a change of size through window `resize` events and `PanelSize`, but opening the EFB at the world map changes `PanelSize` alone.

The EFB, the sim's tablet, has two settings for its shape in its own Settings app's General section: Tablet size, Small, Medium, or Large, and Tablet orientation, Vertical or Horizontal. Orientation applies only to the tablet on the 2D screen, not popped out. The EFB publishes the app area as `window.PanelSize`, an observable width and height, which holds the dock along the view's foot, and the orientation as `window.PanelInfo.orientation` (read in fs-base-efb 0.1.10, `efb_os.js`, `sizeUpdate`).

## The six shapes

At Free flight's world map, in a 1,874 by 1,316 window, with the sim's Settings app open, p21 sent the EFB's own setting events, `SET_2D_ORIENTATION` and `SET_2D_SIZE`, from its page, and the EFB took every one:

| Orientation | Size | The EFB's window | `PanelSize` | The app's view, `efb-view` | Scale |
| --- | --- | --- | --- | --- | --- |
| Vertical | Small | 598 by 793 | 456 by 679 | 456 by 644 | 504 / 516 |
| Vertical | Medium | 695 by 928 | 545 by 810 | 545 by 770 | 601 / 516 |
| Vertical | Large | 790 by 1,060 | 632 by 940 | 632 by 893 | 696 / 516 |
| Horizontal | Small | 793 by 598 | 679 by 456 | 679 by 421 | 699 / 716 |
| Horizontal | Medium | 928 by 695 | 810 by 545 | 810 by 505 | 834 / 716 |
| Horizontal | Large | 1,060 by 790 | 940 by 632 | 940 by 585 | 966 / 716 |

The scale is the EFB's own, its `--panel-width` over `--base-width`.

- **Landscape is portrait turned on its side.** At each size, the window and `PanelSize` swap their sides, and the scale stays the same: about 0.98 at Small, 1.16 at Medium, and 1.35 at Large.
- **In the EFB's own units,** a pixel count over that scale, which is how the EFB's stylesheet sizes everything from a base 516 by 716, the view is about 468 by 660 in portrait and 696 by 433 in landscape at every size. So an app's page is narrower and shorter than the base. [What the EFB's stylesheet offers an app](what-does-the-efbs-stylesheet-offer-an-app.md) has the variables behind it.
- **The dock** is the rest of `PanelSize`, 35px tall at Small and 47px at Large.
- **The stylesheet's media queries** match the EFB's window: `orientation: landscape` at each Horizontal size, and `max-height: 716px` at Horizontal Small and Medium. `max-width: 516px` matched none of the six.
- **The sim's own Settings app** keeps its type size in landscape and lays its rows out wider, with fewer on screen.

Only this one window size was tried, so whether the EFB's window keeps to about 60%, 70%, and 80% of the sim window's height at the three sizes is unverified. The tablet popped out, and in a cockpit, weren't tried.

A second run, with an app of ours in the EFB's page at the world map of MSFS 2024 1.9.21, in a 1,844 by 1,316 window, read `PanelSize` at 447 by 667, 537 by 799, and 621 by 925, and the view at 447 by 632, 537 by 759, and 621 by 879, at the three sizes in portrait (2026-11-01).

## The status bar over the view

The EFB's own status bar, `div.status-bar`, at `z-index` 998, covers the view's top, 25px tall at Small, about 29 units of a page scaled to a 516-wide base at every size. It draws the EFB's notifications at its left and the date at its right, over whatever the app has there. A press there falls through to the app's page, except on its `notifications`, 25px by 15px (measured on MSFS 2024 1.9.21, 2026-11-01). So an app scaled to 516 wide has about 700 units of height below the bar.

## What an app hears when the size changes

- **A change of size or orientation** fired three or four `resize` events on the window, an orientation change passing through a square 790 by 790 window, and then `PanelSize`'s width and height changed, 8ms to 16ms after the last `resize`. `PanelInfo.orientation` changed once, at the turn to Horizontal (2026-10-30).
- **The device pixel ratio** reads 1 whatever the size, so a bigger tablet draws a page bigger only if the app scales it.

## A closed EFB is wider at the world map

At the world map, the EFB's page is laid out with no frame while the EFB is closed, so an app's view fills the whole window and `PanelSize` reads larger. With the EFB's window 715 by 956 throughout, read every 100ms and at each event (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-12-17):

| The EFB | `PanelSize` | The app's view |
| --- | --- | --- |
| Closed | 649 by 930 | 715 by 910 |
| Open | 563 by 838 | 563 by 796 |

Opening it fired no `resize`, since the window kept its size, and no `onResume` for an app that was already the current one, since closing the EFB doesn't pause it. Only `PanelSize`'s width and height told their subscribers, while the view still read 649 by 884, and the view had its new size within 80ms. So an app that took its size while the EFB was closed, as after a flight ended with it open, keeps that size on opening unless it follows `PanelSize`.

## What Dual Input does with it

Our app scales its page by the tablet's shorter side over 516, through CSS `zoom`, starts below the status bar, and measures again 150ms after any `resize`, `PanelSize` change, or coming back on screen (`useViewSize` in `src/platform/efb-shell/src/view.ts`). [Why the EFB app scales with zoom](../decisions/why-does-the-efb-app-scale-with-zoom.md) says why, and [the change that made it follow `PanelSize`](../changes/2026-12-17-the-efb-app-fits-on-the-world-map.md) says what it fixed. Landscape has no layout of its own in our app yet.

## Where to check

In `experiments/areas/interface/results/`:

- the six shapes, with a screenshot of each cropped to the EFB, and what an app heard: `p21-efb-landscape-2026-10-30-17-36-53.txt`, and the run before it, with the same sizes and no screenshots, `p21-efb-landscape-2026-10-30-17-32-58.txt`
- the three sizes with our app in the EFB, and the status bar: `p24-efb-scale-efb-2026-11-01-16-27-54.txt` and `p24-efb-scale-efb-2026-11-01-16-32-51.txt`

The closed EFB's wider page was read through the sim's inspector, with no run file.
