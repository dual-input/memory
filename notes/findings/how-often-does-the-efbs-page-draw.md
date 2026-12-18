---
title: How often does the EFB's page draw?
about: [sim/efb]
date: 2026-11-02
evidence: measured
seen_on: [MSFS 2024 1.9.21, MSFS 2024 SunRise 12.2.282174.999, Black Square Baron 58P on 2026-11-02]
code: [src/packages/ui/src/lib/press.ts, src/platform/efb-shell/dev/frame-rate.ts, experiments/areas/interface/p26-sim-session/frame-rate.mjs]
---

The EFB's page draws 15 frames a second, a frame every 66.7ms, at the world map and in a flight alike, half the rate of the sim's other pages. So a quick click's press and release often fall between two frames and show nothing, and every motion on an EFB app's page moves in steps of 66.7ms.

The EFB is the sim's tablet, and every app on it, the sim's own and add-ons', draws inside its one page. The rate was read from `requestAnimationFrame` in each page, through the sim's inspector. The flight's run waited for the sim's window to have the focus first, since the rates fall without it.

## At the world map and in a flight

| Where | The page | Frames a second | Between frames |
| --- | --- | --- | --- |
| Free flight's world map, a pilot clicking and sweeping the mouse for 15s | The EFB's | 15 | median 66.6ms, longest 69.6ms, in 226 frames |
| The same moment | The world map's `atlas`, the menu's `mainUi`, and the toolbar's | 30 | 33.3ms to 33.4ms |
| A flight in the Baron 58P, Dual Input's app open and idle | The EFB's | 15 | p50 66.7ms, p99 70.2ms, at most 71.3ms |
| The same flight | The toolbar's | 30 | p50 33.4ms, p99 36.4ms, at most 39ms |
| The same flight, the app's tabs changing every second | The EFB's | 15 | p50 66.8ms, p99 85.3ms, at most 87ms |

The world map was measured on MSFS 2024 1.9.21 on 2026-11-01, and the flight on MSFS 2024 SunRise 12.2.282174.999 on 2026-11-02, in the Black Square Baron 58P. The sim's `GlassCockpitsRefreshRate` setting was at its highest, `Quality 2`, so it doesn't explain the lower rate. We haven't changed it to see whether it moves the EFB's.

## What it does to a quick click

Mouse events arrive on a 33ms grid, twice per frame, and a pilot's press held 33ms to 68ms. Of 9 presses on a button at the world map, with the button's `:active` style eased over 150ms:

- on 3, the down and the up fell inside one frame, so nothing could show;
- on 6, `:active` showed on a frame;
- on 1, the button's 1px nudge had moved on a frame, since it eased in over 150ms.

Each press still arrived as a click, so the app heard it. Only what the pilot sees of it was lost.

## What it does to motion

- **Hover:** a button's color took three frames to arrive, 68ms, 135ms, and 201ms after the mouse entered, through a 150ms ease, which a pilot read as late.
- **Any ease** runs at this rate: a 150ms fade is about two frames and reads as a step, and a 220ms ease about three.

## What Dual Input does with it

Our kit of components holds a press itself, through `data-pressed`, for as long as the mouse does and for 134ms at least, two frames, with the nudge instant (`showPress` in `src/packages/ui/src/lib/press.ts`). A hover's color, and a field's focus ring, arrive and leave at once. In the SDK's CoherentGT Debugger, which runs our pages in the sim's browser engine with no sim, the quickest click, a down and an up posted with no wait, then showed for 95ms to 135ms, moved on every frame. [Why the kit listens for mouse events](../decisions/why-does-the-kit-listen-for-mouse-events-and-ask-for-the-keyboard-itself.md) has the kit's rules, and our development page can draw at the EFB's rate in a browser, to judge a motion with no sim (`src/platform/efb-shell/dev/frame-rate.ts`).

## Left open

- Whether a setting of the sim changes the EFB's rate.
- How long a pilot's hand takes to reach the page's event, which the page can't see.

## Where to check

In `experiments/areas/interface/results/`:

- the world map, each press and hover with its frame: `p24-efb-scale-press-2026-11-01-16-49-26.txt`
- the flight, beside the toolbar's page: `p26-frame-rate-2026-11-02-17-14-21.txt`, from `experiments/areas/interface/p26-sim-session/frame-rate.mjs`
