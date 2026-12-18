---
title: What does a canvas draw in Coherent GT?
about: [sim/coherent-gt]
date: 2026-11-02
evidence: measured
seen_on: [the SDK's CoherentGT Debugger, MSFS 2024 SunRise 12.2.282174.999, Black Square Baron 58P on 2026-11-02]
code: [src/packages/crew/src/heads/trace.ts, src/packages/crew/src/heads/live.ts]
---

A 2D canvas draws rectangles, paths, arcs, strokes, and gradients, but takes no pixels: nothing computed a pixel at a time reaches it except as one 1px `fillRect` for each pixel. There's no 3D context at all. In the sim's EFB, a canvas's new drawing also shows only once something about its element changes.

Coherent GT is the browser engine the sim draws its pages with ([Coherent GT](../../parts/sim/coherent-gt.md)). We found this on 2026-11-01, when the pilots' heads and figures in Dual Input's [EFB app](../../parts/efb-app.md), ray traced and drawn with `putImageData` in Chromium, first ran in the SDK's CoherentGT Debugger, a copy of the engine that runs our pages with no sim. How the app draws them now is in [how the app draws and moves the pilots' figures](../how-it-works/how-does-the-app-draw-and-move-the-pilots-figures.md).

## What draws and what doesn't

In the debugger, on the sample app and on a canvas of each kind beside it:

| Draws | Draws nothing |
| --- | --- |
| `fillRect` with a solid or an alpha color, and `clearRect` | `putImageData`, from `createImageData` or `new ImageData` alike |
| Paths, arcs, and strokes | `drawImage` from another canvas |
| Linear gradients | A radial gradient with its inner circle off its outer circle's center |
| A radial gradient with both circles at one center | |

And of what reads pixels back, `getImageData` throws `NotSupportedError`, and `toDataURL` returns an empty string.

Outside a canvas, the off-center radial gradient does draw: a CSS `radial-gradient` and an SVG `radialGradient` placed off center both drew it. Inset `box-shadow`s and `filter: blur()` draw too.

## What drawing pixel by pixel costs

So a picture computed a pixel at a time draws as one 1px `fillRect` for each, each building its color as a string. In the debugger, 1,250 alpha pixels took 2.2ms of JavaScript. At that rate, a 28px head of about 1,000 pixels costs under 2ms a frame while it moves, and a figure 260px wide would cost tens of milliseconds, which is why the app's heads are traced this way and its figures are SVG (`src/packages/crew/src/heads/trace.ts`).

Tens of thousands of `fillRect`s on one canvas closed the debugger's window.

What the `fillRect`s cost the sim's GPU, and how fast they run in a flight, we haven't measured.

## A canvas's new pixels in the sim's EFB

In the sim's EFB, a canvas that drew again with nothing else about its element changing kept showing what it drew first. In a flight in the Baron 58P, the heads in preflight were meant to follow the cursor: 865 mouse moves reached the page, each head's look went where its code aimed it, and the heads drew 286 times, yet pictures of the sim with the cursor at two far corners showed the same head (MSFS 2024 SunRise 12.2.282174.999, 2026-11-02). In the debugger the same heads followed the cursor with nothing more done.

Changing the canvas's `opacity` between 1 and 0.999 on each draw made every look show, and that's what the heads do (`src/packages/crew/src/heads/live.ts`). It's one of two changes the EFB failed to paint; the other is in [what Coherent GT gets wrong in SVG](what-does-coherent-gt-get-wrong-in-svg.md).

## 3D

There's none. In the debugger, `getContext` returns null for `webgl`, `experimental-webgl`, `webgl2`, and `experimental-webgl2`, `WebGLRenderingContext` and `OffscreenCanvas` aren't defined, and the engine names itself `CoherentGT/2.0` in its user agent. So no page of ours can draw a live 3D model.

CSS's `preserve-3d`, `perspective`, and `rotate3d` parse, and we haven't looked at how they draw. Whether the sim's own pages lack a 3D context too we haven't checked.

## What we got wrong first

While finding these, we claimed a context taken before its canvas is sized draws nothing. Tested once we doubted it, it draws, as in a browser.

## Where to check

Each of these was read through the debugger's inspector, or the sim's, on the EFB app's sample and its real build, with no results file of its own.
