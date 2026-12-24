---
title: Where does Coherent GT lay out a page unlike a browser?
about: [sim/coherent-gt]
date: 2026-11-02
evidence: measured
seen_on: [the SDK's CoherentGT Debugger, MSFS 2024 SunRise 12.2.282174.999]
code: [src/platform/efb-shell/src/session/home-rest.tsx, src/packages/ui/src/surfaces/tooltip.tsx, src/packages/crew/src/ready.tsx, src/packages/ui/src/controls/link.tsx, src/platform/efb-shell/src/session/session-tab.tsx, src/platform/efb-shell/src/session/fold.ts, src/packages/ui/src/motion/scroll-page.tsx]
---

In a handful of places our pages came out unlike they would in a browser: a flex item that wouldn't shrink, a `max-content` width short by its padding, a rounded button that cut what it held, an underline that hugged its letters, a pinned card that sat a pixel low, an animation frame's clock that counts from another moment, and no tooltip for a `title`. Each had a way around it, below.

Coherent GT is the browser engine the sim draws its pages with ([Coherent GT](../../parts/sim/coherent-gt.md)). These are what we met building Dual Input's [EFB app](../../parts/efb-app.md) and [banner](../../parts/efb-app/banner.md) on 2026-11-01 and 2026-11-02, mostly in the SDK's CoherentGT Debugger, a copy of the engine that runs our pages with no sim, and the rest in the sim. The full lists of what the engine takes are in [what JavaScript it runs](what-javascript-does-coherent-gt-run.md) and [what CSS it keeps](what-css-does-coherent-gt-keep.md). What the sim's own stylesheets do to our pages, which is a different cause, is in [what the sim's stylesheets set around our pages](what-do-the-sims-stylesheets-set-around-our-pages.md), and what scaling does, in [what zoom does to a page](what-does-zoom-do-to-a-page-in-coherent-gt.md).

## What we met, and what we did

| Where | What a browser does | What Coherent GT did | What we did instead |
| --- | --- | --- | --- |
| A flex item with `flex: 1` whose children are all absolute | Shrinks with its parent | Kept the 331px it first took while its parent shrank to 170px, and ran that far past its parent's foot | `min-height: 0` on it, which shrank it to 189px. The standing figure's room on home has `min-h-0`, so a refusal growing the start card no longer pushes the figure down over the tab bar (`src/platform/efb-shell/src/session/home-rest.tsx`) |
| `width: max-content` under `box-sizing: border-box` | Fits the words and the padding | Came out short by the padding, 115px where the words and padding took 139px, so the words wrapped | An absolute box with its width left alone, which gave 139px and still took `max-width`. The kit's tooltip is one (`src/packages/ui/src/surfaces/tooltip.tsx`) |
| A border on an inline span inside a `<button>` with a 10px radius, 20px tall | Runs the span's width | Stopped about 3.5px short at each end, cut at the button's corners, though the span's rect was the button's full width and the button's `overflow` read `visible`. With no radius, it ran the whole width | What a rounded button draws past its edge sits beside it: Ready's ring, which spreads as it's pressed, is outside the button (`src/packages/crew/src/ready.tsx`) |
| A link's underline | Takes `text-underline-offset` | Drops it, and a plain underline hugs the letters | The underline is a border on an inline element, which sits at the foot of the font's own box and takes no room from the line (`src/packages/ui/src/controls/link.tsx`) |
| A card pinned with `position: sticky` | Pins at its scroll box's edge | Pins only as `-webkit-sticky`, and then a pixel or two below the edge, so in the sim's EFB a band of what scrolled under showed above the card | The session card takes both spellings from a class, since each engine reads one, and a strip of the page's background reaches above it (`src/platform/efb-shell/src/session/session-tab.tsx`) |
| `requestAnimationFrame`'s timestamp | Counts from the same moment as `performance.now()` | Read 2,104,645 where `performance.now()` read 1,171,353, so the heads in preflight, which compared the two, never nodded or glanced, and in the sim's EFB didn't follow the cursor at all | Code that times a motion reads `performance.now()` in the callback, as the heads, the figure, and the portrait do |
| A `title` attribute | Shows a tooltip on hover | Shows nothing: a pilot resting the mouse on a tab in the sim saw none | The tab bar took the kit's own tooltip, until the pilot saw it in the sim and didn't like it, so the tab bar has none today |

The `title` was seen in the sim, MSFS 2024 SunRise 12.2.282174.999, on 2026-11-02. The pinned card's band was seen in the sim's EFB on the EFB app's sample on 2026-11-01. The rest was measured in the debugger on 2026-11-01.

A wrong guess came first on the flex item: we blamed `bottom` on an absolute `svg` inside it and wrote that into a comment. Testing showed `bottom` holds, so the comment and the box it justified came back out.

## What worked as in a browser

The session card's [fold as the page scrolls](../decisions/why-does-the-session-card-fold-as-the-page-scrolls.md), which we had expected to be the risk, draws as it does in a browser: `-webkit-clip-path` and `-webkit-mask-image` set on every frame drew, with the folded row's parts gliding by transforms. Today the session card's fold glides and fades its parts, with a part at rest taking no transform, since a transform blurs text (`src/platform/efb-shell/src/session/fold.ts`), and it's the kit's cards that fold away on a scrolling page that set the clip path and the mask on each scroll (`src/packages/ui/src/motion/scroll-page.tsx`).

We also claimed, while finding these, that a scrolling box's bottom padding doesn't count toward its scroll. Tested once we doubted it, it does, as in a browser.

## Found in the sim on the first sample

The EFB app's sample in the sim's EFB showed four more things the debugger's first pass had missed, each reproduced in the debugger and fixed:

- the start card clipping a refusal once a turn had run, since the turn's last timer was canceled with the render it caused;
- the pinned card's band, in the table above;
- a click lost when the cursor crossed from one child of a row to another as it pressed, so in the sample every child of a pressable row ignored the mouse;
- the fade at a page's foot missing until a first scroll, since nothing measured the page again when a font loading or a part coming in changed its height. Coherent GT has no `ResizeObserver`, so our pages measure after every render.

## Where to check

Each of these was read through the debugger's inspector, or the sim's, or seen on screen, with no results file of its own.
