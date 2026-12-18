---
title: What does Coherent GT get wrong in SVG?
about: [sim/coherent-gt]
date: 2026-11-23
evidence: measured
seen_on: [the SDK's CoherentGT Debugger, MSFS 2024 on 2026-11-23, Black Square Baron 58P on 2026-11-23]
code: [src/packages/crew/src/ready.tsx, src/features/take-control/efb/strip.tsx, src/packages/ui/src/controls/tab-bar.tsx, src/platform/efb-shell/src/figure/drawing.ts]
---

It draws a stroke with no dashes, leaves a filled shape's edges unsmoothed, and in the sim's EFB once painted an icon blank when its color changed under the cursor. An arc in a path draws, and redraws when code changes it, so that's how our rings drain.

Coherent GT is the browser engine the sim draws its pages with ([Coherent GT](../../parts/sim/coherent-gt.md)). We met these building Dual Input's [EFB app](../../parts/efb-app.md) and [banner](../../parts/efb-app/banner.md), first in the SDK's CoherentGT Debugger, a copy of the engine that runs our pages with no sim, on 2026-11-01, and the icon in the sim on 2026-11-23. Two other things go wrong with an `svg` that aren't the engine's drawing: under `zoom`, one sized only by its `width` and `height` attributes doesn't take the zoom, and one of 1px draws nothing below a zoom of 1, both in [what zoom does to a page](what-does-zoom-do-to-a-page-in-coherent-gt.md); and the EFB's own stylesheet sizes every `svg` to fill its box, in [what the sim's stylesheets set around our pages](what-do-the-sims-stylesheets-set-around-our-pages.md).

## Dashes

`stroke-dasharray` and `stroke-dashoffset` change nothing, given as attributes or in a style, and `getTotalLength` is missing (debugger). So a ring that drains by sliding its dash, as the countdown before Ready first did, stays full.

## Redrawing an arc

A path's arc draws, and setting its `d` from code redraws it. So the countdown's ring, and take-control's hold ring, set the arc that's left on every frame, through the kit's `arcFromTop` (`src/packages/crew/src/ready.tsx`, `src/features/take-control/efb/strip.tsx`).

## A shape's edges

A filled shape's edge isn't smoothed, however it's stroked or scaled, while a gradient's alpha is (debugger). We found it matching SVG to the ray-traced head the app draws on a canvas, with gradients sampled from the tracer's own shading: a ball and a nose matched the traced head almost exactly at 180px, and stayed a little stepped at 44px. Four ways to smooth the edge failed:

- a hairline stroke around it;
- drawing it larger and scaling it down;
- a ball drawn in CSS instead;
- a blur, whose least radius softened the whole picture.

So a small drawing whose edges matter, such as a head with its nose, is traced on a canvas, and anything bigger is SVG, where the steps don't show. The whole figure matched the tracer closely once its limbs drew behind the body's balls and a contact shadow became a gradient on a circle the size of its ball. Three more limits the figure works around, a radial gradient with a focal point, a `viewBox` in units as small as meters, and a clip path that wipes what's under it, are in [how the app draws and moves the pilots' figures](../how-it-works/how-does-the-app-draw-and-move-the-pilots-figures.md), with what a canvas can't do in [what a canvas draws](what-does-a-canvas-draw-in-coherent-gt.md).

## An icon left blank after its color changed

In the EFB app's tab bar, a click on a tab and then the cursor moving away left the tab's icon blank, nearly every time on Traffic, until the cursor came back over it. In the Baron 58P, read through the sim's inspector while the icon showed blank, the button, the Lucide `svg`, and its path all computed the right color, the kit's sky, `rgb(116, 212, 255)`, at opacity 1, visible, and 19 by 19. So the engine kept a blank paint of an `svg` whose color had changed (MSFS 2024, 2026-11-23).

The change that didn't show came from the kit's styles then: every tab took a white color on hover, and the active tab sky. Hovered through the click that made it active, the tab stayed white, and the cursor leaving turned it sky. Hovering again turned it white and painted it.

With a rule that kept the active tab sky while hovered, clicking Traffic and moving away about five times, and the same on other tabs, left no icon blank. So the kit's tab bar gives only an inactive tab a hover color, and an active tab's color changes with the click alone (`src/packages/ui/src/controls/tab-bar.tsx`).

It's the second change the sim's EFB failed to paint, after a canvas's new drawing, which shows only once something about its element changes ([what a canvas draws](what-does-a-canvas-draw-in-coherent-gt.md)).

### What we don't know

What about the click leaves the paint stale. An inactive tab's hover ending is the same kind of change with no click before it, and no pilot has seen it leave an icon blank. So any other icon whose color changes under the cursor as it's clicked could go blank the same way, and we haven't found a rule that says which will.

## Where to check

Each of these was read through the debugger's inspector, or the sim's, with no results file of its own.
