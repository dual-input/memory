---
title: How does the app draw and move the pilots' figures?
about: [efb-app]
date: 2026-12-17
code: [src/packages/crew/src/heads, src/platform/efb-shell/src/figure, src/platform/efb-shell/src/session/home-rest.tsx, src/platform/efb-shell/src/setup/identity-card.tsx]
---

A pilot's head is ray traced onto a canvas a pixel at a time, and a whole figure is drawn as SVG shapes shaded from the same tracer, since the sim's browser engine can't take a traced picture any other way and a figure is too big to paint by pixels. The heads in preflight watch the cursor, and the figure standing on home follows it and reacts to Host and Join.

These are the app's own drawings of the pilots, in the EFB app and on the banner. They have the shape and colors of the [figures in the cockpit](../../parts/figures.md), balls and sticks in each pilot's color, at the cockpit figure's sizes (`SPEC` in `src/packages/crew/src/heads/trace.ts`), but they're drawn here and nothing in the sim draws them.

There are three:

- **A head**, 28px, wherever the app lists pilots: the crew rows, the session card's folded row, the sharing card on the Traffic and ATC audio tabs, and the banner's cards. It's in `@dualinput/crew` (`src/packages/crew`), since the EFB app and the banner both draw it.
- **The standing figure**, 260px wide, on home under the start card, when the guide is done, the aircraft has a profile, and the profile has no notes for pilots (`src/platform/efb-shell/src/session/home-rest.tsx`).
- **The portrait**, 128px, on the name and color card that first-time setup and the Figures tab share: the figure seated and cropped at the waist, holding the portrait's bottom edge (`src/platform/efb-shell/src/setup/identity-card.tsx`).

## Why a head is traced and a figure is SVG

Coherent GT, the browser engine the sim draws its pages with, gives a canvas no way to take pixels: `putImageData` and `drawImage` draw nothing, and `getImageData` throws. What does draw is `fillRect`, paths, arcs, and gradients (measured in the SDK's CoherentGT Debugger, 2026-11-01). It has no 3D context either. So a traced picture reaches the screen only as one 1px `fillRect` for each pixel, each building its color as a string. 1,250 pixels cost 2.2ms that way, so a head, at about 1,000 pixels, costs under 2ms a frame while it turns, and a figure 260px wide would cost tens of milliseconds (same run).

SVG, with gradients sampled from the tracer's own shading, matches the traced head almost exactly at 180px, but at 44px it stays a little stepped. Four ways to smooth it failed: a hairline stroke, drawing larger and scaling down, a ball drawn in CSS, and a blur, whose smallest radius softened the whole picture (same run). A head is small and its nose needs that smoothness, so heads stay traced and anything bigger is SVG.

## How a head is drawn

The head is a ball and a tapered stick for its nose, lit like a studio photo: a soft key light high on the left, a cool fill from the right, a rim light from behind that outlines it, and an ambient of sky above and floor below. One ray runs for each pixel, parallel, as from a camera far away (`trace.ts`).

Each frame draws one pass, each from a slightly different spot inside the pixel, blended into the passes before, so the edges smooth over a few frames (`pass` in `src/packages/crew/src/heads/live.ts`). The canvas has one pixel for each real pixel at the app's zoom, so the head stays as sharp as the words beside it.

The sim shows a canvas's new pixels only once something about its element changes, so a head redrawn with nothing else moving stayed as it was. Each draw flips the canvas's opacity between 1 and 0.999 to make it show (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, in the Baron 58P).

## How a figure is drawn

The figure is balls and sticks under one fixed light, so a ball looks the same wherever it stands, and one radial gradient draws every ball of a color. A stick takes a linear gradient across it, sampled from the tracer at each point around it (`src/platform/efb-shell/src/figure/drawing.ts`). Drawing what the tracer draws leans on three of the engine's limits:

- A radial gradient with its focal point off center draws nothing, so each ball's gradient is centered on its highlight.
- A `viewBox` in units as small as meters draws nothing, so everything is in the page's pixels.
- A clip path wipes out what's under it, so a ball's shadow is a gradient on a circle the size of the ball, and the portrait draws its body in a box that clips it, with the hands in a drawing of their own on top, hanging over the edge.

The engine doesn't zoom an SVG's `width` and `height` attributes, so each drawing is sized in CSS too. Each frame moves the shapes where the pose puts them, and the document changes order only when what's in front changes.

## What home's figure does

It stands with its hands on its hips, breathing and shifting its weight a little, and follows the cursor with its head, looking at Host when the cursor isn't on the page.

If the pilot moves the cursor around without hosting, it grows impatient, by how far the cursor travels: a foot taps, it glances up at Host and back, its hands drum on its hips, and at last it shrugs, holding the shrug while the cursor is shaken at it. Its impatience drains once the cursor rests.

When the cursor or the focus lands on Host, the code field, or Join, it hops and freezes mid-gesture, breath held, leaning toward it with its eyes on the cursor, or on the code's slot being typed in. Pressing Host or Join winds it up. If our servers accept, it jumps for joy and falls over backward off the page, as the start card turns into the session card, and once it's off the page it's gone for good. If they refuse, it deflates.

It keeps the size it opened with, from the bottom of its room, so it stays put when a refusal makes the start card taller, and opens again at a new size when the sim's view changes shape. After the pilot changed the sim's resolution, it had stood under a third of its height.

## What the portrait does

Its head turns toward the cursor, as the cockpit figure turns where its pilot looks, and with the cursor away it looks at the color it wears. When the pilot picks another color, it startles: its body jolts up and settles with a small bounce, its head lags and tips back, and its hands pop off the edge one after the other (`src/platform/efb-shell/src/figure/portrait.tsx`).

## What the heads do in preflight

While the cursor is on the EFB, each head on the session card watches it, turned no more than 30 degrees. Each is a little late, by 40ms to 150ms, and settles at its own pace, both seeded by its pilot's ID, so a sweep of the cursor ripples across the crew. With the cursor off the EFB, the heads rest, looking toward the pilot's name and a little down.

- Over this pilot's Ready, while it's unpressed, every head looks at it and bobs.
- Over Leave, every head shakes slowly.
- A pilot who readies nods, while the others turn to them for a moment.
- A pilot out of the flight hangs still, looking down, dimmed by mixing its color with its window's, since at 40% opacity its nose showed the window through it.
- In the folded row, each head turns its back as it docks, so at rest it's a plain colored ball that never redraws.

A pilot's heads on one card share one mind, so the folded row's head takes over from the crew list's as the card folds without a jump. On a banner card about a pilot who's out, such as one who left the flight, the head faces forward, dimmed, since a slump read as turned too far at that size. Heads that watch nothing, as in the crew list outside preflight, hold still.

We made them watch because things that are alive move, and the cursor is the motion the pilot is already making: a still cursor costs nothing, where heads that looked around by themselves read as chaotic.

## What they cost

- **Heads:** one loop draws every head on the page, at most 30 times a second and in at most 4ms a frame, taking turns from where the last frame stopped when a page has many. A head draws only while its look moves, and for 8 frames after while its edges smooth. One that doesn't watch stops after 16 passes. The loop skips a head that's scrolled out of its list or faded by the fold, which it measures itself, since Coherent GT has no `IntersectionObserver`. A pass took about 0.40ms a head on our development machine, measured only in Chrome and Node.
- **The standing figure** draws only when its pose changes. At rest, where breathing moves it by under 2px, it's posed at most every 150ms, and it draws nothing while its tab is hidden or the EFB is closed.
- **The portrait** draws only while it turns or startles.

What they cost the sim's GPU during a flight hasn't been measured. The EFB's page draws 15 frames a second in the sim, so the 30-frame cap is never what limits them there (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, in the Baron 58P, `experiments/areas/interface/results/p26-frame-rate-2026-11-02-17-14-21.txt`). The first whole app in the sim was judged good enough for now, the figures included (same day).

The heads, the figure, and the portrait time everything by `performance.now()`, since in Coherent GT a frame's own timestamp counts from another moment: the heads compared the two at first, and never nodded or glanced (measured in the SDK's CoherentGT Debugger, 2026-11-01).

## With Reduce motion on

All three move in a few held poses instead: home's figure only follows the cursor and answers Host, the code field, and Join. [What Reduce motion changes](what-does-reduce-motion-change.md) has the poses and why.
