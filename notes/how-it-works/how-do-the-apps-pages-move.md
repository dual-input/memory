---
title: How do the apps' pages move?
about: [efb-app/kit]
date: 2026-12-16
code: [src/packages/ui/src/motion, src/features/avatars/efb/part.tsx]
---

A change to a page plays as one short moment in three steps: what's leaving fades out, the layout settles into its new shape, then what's new fades in. Pages scroll without a scrollbar, by the wheel or a drag, and fade at their edges to show there's more. The [kit](../../parts/efb-app/kit.md) draws all of this in `src/packages/ui/src/motion/`, for the [EFB app](../../parts/efb-app.md) and the [banner](../../parts/efb-app/banner.md).

With Reduce motion on in Settings, every change shows at once instead, and a page that would scroll by itself jumps there. The pilot's own scrolling, coasting included, still moves.

## A change is one moment in three steps

When something on a page changes, such as a card turning into another, `useMoment` in `moment.tsx` runs the change in three steps, so nothing moves two ways at once and nothing moves while it's being read:

1. **Out**, 120ms: what's going fades, its words rising 4px as they go.
2. **Move**, 220ms: with nothing changing on show, the layout settles. A part that comes or goes, a `Room`, eases its height open or shut here.
3. **In**, 200ms: what's arriving fades up into its place. It starts 150ms into the move, once the layout is about 80% there, since waiting for the move to end left a row blank for a beat. Parts can arrive one after another, 40ms apart, up to five steps.

A control the pilot pressed answers at once, outside the moment. A value that changes without a new key, such as a count, shows as it comes, with no moment.

At the world map the EFB's page draws only 15 frames a second (MSFS 2024 1.9.21, 2026-11-01, `experiments/areas/interface/results/p24-efb-scale-press-2026-11-01-16-49-26.txt`), so a 120ms fade there is about two frames.

`useReveal` is the same idea for a part that one control opens and shuts, such as a help note's body. Opening, it eases open at once and its content fades in once it's about 80% open. Shutting, its content fades first, then it eases shut.

## What moves, and how a position is read

What fades and rises moves only by `opacity` and `transform`. The one thing that changes the layout is a `Room`'s height, during the move step, and nothing else is laid out again while the page moves.

Where an element sits is read from its offsets (`placeIn` in `place-in.ts`): its `offsetTop` and `offsetLeft`, added up through each box around it, minus what each has scrolled. Offsets read the same in every engine and ignore a moment's transforms. Under the `zoom` that fits the app to the tablet's size, they read in the app's own units, so no number needs converting.

Coherent GT, the browser engine the sim draws its pages with, has no `ResizeObserver`. So a `Room` measures its content after every render and again every 250ms, since content can change size with nothing rendering, as when a font loads. A `Room` on a hidden tab measures nothing, since its content reads 0 there. An open `Room` cuts off what overflows it only while it's shut or moving, so a card at rest inside it keeps its outline and shadow.

## Scrolling

A box that holds more than it shows scrolls by the wheel, or by a drag anywhere on it (`useScroller` in `scroller.ts`). A drag matters in the sim, where a mouse in the cockpit or a VR pointer may have no wheel.

- **No scrollbar.** The box draws none, since its fades say there's more, and a scrollbar would take 6px of its width the moment it overflowed. It's hidden through `::-webkit-scrollbar`, which Coherent GT keeps, where it drops `scrollbar-width`.
- **A drag** starts once the press has moved 8 of the app's units, so a click still clicks. It follows the window's mouse events, so it keeps going off the box, and the click that the release would send is swallowed.
- **Coasting.** A drag let go of faster than 0.3px a millisecond coasts on, losing 1% of its speed each millisecond, as iOS's scroll views do at their fast rate. It stops below 0.05px a millisecond or at either end. The speed is read over the last 80ms, so one jittery move doesn't set it. A slower release stops where it is, since a slow drag coasting on crawled.
- **A glide** to a place, as when a page settles where it should land, is a spring with no bounce, with a response of 0.2s, that starts at the speed the box already has, so letting go of a flick carries straight into it. A wheel or a press stops any motion.
- **A box inside another**, such as a list's window inside a page (`ScrollWindow` in `scroll-window.tsx`), takes a drag only if it can scroll the way the drag goes. Otherwise the page takes it.

## The fades and folds at a scroll box's edges

A scroll box's fades are a mask on the box itself, so its content fades out to whatever is behind it (`fadeMask` in `scroller.ts`). A mask is clipped with what it masks, so the two can't come apart. A layer painted over the edge could: at a fraction of a pixel, the box's clip rounded out to the row its edge fell in while the fading layer covered only a sliver of that row, so a row of what scrolled under showed at full strength past the fade (measured in Chromium, 2026-10-31). Each fade shows only while there's more that way, and comes and goes over 200ms. A list's window fades 24px at both ends.

A whole page (`ScrollPage` in `scroll-page.tsx`) fades only at its foot, over 32px. At its top, what scrolls away goes one of two ways, with a clip and masks only, so nothing is laid out again:

- **A surface folds.** Once a card's top reaches the page's top, its top edge holds there, rounded as its corners are, while its content scrolls up under that edge, so the card shortens from the top until it's gone. Its content fades over the 16px under the held edge, and the card's own surface doesn't. Each card owns its fold, as an unclipped wrapper around a clipped layer and an edge layer, and registers them with the page (`useFold`). One scroll loop then sets two numbers on each, how deep the clip goes and how strong the fade is.
- **Anything else fades.** Words and controls outside a card are wrapped in `Fades`, and each fades over the page's top 24px through a mask of its own, coming in as the page leaves its rest.

The folds and fades run on every scroll, and on the box's checks every 250ms too, since a `Room` opening above a card moves it with no scroll. Coherent GT keeps the `-webkit-` forms of `mask-image` and `clip-path` that these use.

The Session tab's card folds its own way, which the [Session tab](../../parts/efb-app/session-tab.md)'s notes cover.

## Scrolling to a part

- **A guide that opens** scrolls the page just enough to show it whole, and not at all if it already shows (`showWhole` in `src/features/avatars/efb/part.tsx`, for the Figures tab's guides). It scrolls down while the guide's foot is below the page's foot, but never so far that its title leaves the top, and up when its title is above the top. It moves a quarter of what's left each frame, so it eases in and follows the guide as it opens. One smooth scroll by the whole distance was cut short, since the page's foot moves down as the guide opens.
- **A link to a part**, such as View update to Settings' update section, scrolls there over 320ms through `useScrollTo`, reading how far it can go on each frame, since what it scrolls to may still be opening.

## Not yet measured

What the masks and the fold cost a frame in the sim's EFB.
