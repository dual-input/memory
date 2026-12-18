---
title: Why do the apps look the way they do?
about: [efb-app/kit]
date: 2026-11-26
rests_on: [what-does-the-efbs-stylesheet-offer-an-app]
code: [src/packages/ui/palette/palette.ts, src/packages/ui/src/kit.css, src/packages/ui/fonts]
---

Because we copied the look of a design we liked, shadcn's Luma preset, and then tuned it to sit well in the sim's dark EFB: neutral grays, small corners, a pale sky blue close to the EFB's own blue, and the Geist font. All of Dual Input's screens draw with this one look, through the [kit](../../parts/efb-app/kit.md), and its colors are in `src/packages/ui/palette/palette.ts`. Here is each part of it, and why.

## Dark only

The [EFB app](../../parts/efb-app.md), the [banner](../../parts/efb-app/banner.md), and the tray app's window have one dark look and no light one, so they don't follow Windows' light or dark setting. That was our choice, and the sim backs it. The sim's EFB is dark only: its `efb_os.css` has no light theme and no `prefers-color-scheme` rule (read in fs-base-efb 0.1.10, 2026-10-25). And Coherent GT, the browser engine the sim draws its pages with, doesn't understand `prefers-color-scheme` at all (p13, MSFS 2024 Steam build 26058316, 2026-10-25), so our pages in the sim couldn't follow the setting anyway.

The kit does have a light palette, `lightColors`, for pages outside the sim whose surroundings are light, such as the profile extension's panel in a light VS Code theme, and the docs site's light mode. It uses sky-700 (`#0369a1`) as its main color, since sky-300 is too pale for text on white. The apps never use it.

## Luma's look at a 4px radius

The components copy shadcn's Luma preset, with pill-shaped switches, on Tailwind's neutral grays at the steps shadcn's dark theme uses, such as `neutral-950` (`#0a0a0a`) for the background. shadcn is a popular set of web components. We use its look, not its code, since its components are built on Tailwind 4, which doesn't draw in the sim ([why](why-does-the-kit-use-tailwind-3-through-a-preset-of-our-own.md)).

Luma sets every corner from one radius, `--radius`, by a fixed multiple: 0.6 times it for the smallest step up to 2.6 times for the largest. Ours is 4px, so the steps run from 2.4px to 10.4px (`borderRadius` in the palette's Tailwind config). Buttons and cards come out at about 10px, inputs and badges about 9px, and tabs about 7px, and switches are full pills.

We chose that on 2026-10-26, on a bench of mockups that drew a sketch of an app's screen in each of shadcn's eight presets, nine grays, and any main color (`experiments/areas/interface/bench`). Luma's controls stand one step taller than those of Nova, the preset we had before: a small button is 32px against 28px, a large one 40px against 36px. At a 4px radius, Luma's buttons and cards keep corners close to the 10px they had under Nova.

## The main color

The main color, shadcn's `primary`, is Tailwind's sky-300, `oklch(82.8% 0.111 230.318)`, which is `#74d4ff`. A button filled with it takes dark text (`#052f4a`). It has 11.9:1 contrast on the background.

It came from the sim. On the bench we settled on `#7ad7ff`, then took the nearest Tailwind color, sky-300. `#7ad7ff` is the EFB's own main color, `--efb-primary-color: #00b4ff`, lightened: both have a hue of 198° in HSL, at a lightness of 74% against the EFB's 50% (computed from the two colors). So our blue sits with the sim's without copying it.

Each color is written as hex in the palette, since Coherent GT reads hex and not oklch. The hex values and the contrasts here are computed from the oklch colors.

## The font

Text is in Geist, with Geist Mono for codes. They ship as TTF files, since in a test inside an EFB app of ours, Coherent GT drew Geist's TTF from our package and from 127.0.0.1 but drew its WOFF2 from neither (p19, MSFS 2024, at the world map, 2026-10-25, `experiments/areas/interface/results/p19-efb-input-2026-10-25-12-28-43.txt`). The checklist's rows are in B612 Mono, the typeface Airbus made for its cockpit displays. Font names are shared by everything in the EFB's page, so ours carry our name, as in `DualInput Geist` (`src/packages/ui/src/kit.css`).

## The status colors

The status colors are Tailwind's 400 steps of amber, red, and green, each with its chroma, the strength of its color, held to 0.14, and slate-300 with its chroma raised to 0.05:

| For | Color | As hex | Contrast on the background |
| --- | --- | --- | --- |
| Information, a notification's lowest level | `oklch(86.9% 0.05 252.894)` | `#bdd7f5` | 13.4:1 |
| Warning | `oklch(82.8% 0.14 84.429)` | `#f1be4d` | 11.5:1 |
| Trouble, shadcn's `destructive` | `oklch(70.4% 0.14 22.216)` | `#ea7977` | 7.1:1 |
| Success, such as Ready | `oklch(79.2% 0.14 151.711)` | `#6fd58d` | 10.9:1 |

A status chip is soft: its color at 15% behind text in its color (`src/packages/ui/src/marks.tsx`).

- **Why their chroma is held to 0.14:** Tailwind's 400 steps go up to 0.209 for green, which looked rough beside sky-300's 0.111, and solid chips in them were too strong, so we lowered the chroma and made the chips soft.
- **Why information is a tinted gray:** a blue of its own would read as a second main color beside sky-300, and violet and purple looked ugly to us. Its tint is raised from slate-300's 0.022 so it still reads apart from the neutral grays.

## A live value's color

A live value, one read from the sim right now, takes Tailwind's lime-300 with its chroma also held to 0.14, `oklch(89.7% 0.14 126.665)`, which is `#c5ee85`, at 15.0:1 contrast on the background. The profile extension shows one this way in the box after a `read:` or `on:` line. It needed a color of its own once sky-300 became the main color, since our earlier profile editor drew live values in blue. Green already means a session's sync is on, so we picked lime, at lime-300's lightness so it reads apart from the success green.

A value the Sync log shows is what a step saw or wrote at its time, not a live one, so it takes the profile's syntax colors instead, teal for a number.

## Left open

Whether the apps show the pilots' figure colors, and how those stay apart from the status colors.

## History

- 2026-11-25: A live value had no color of its own. We gave it lime, and on 2026-11-26 gave the Sync log's values the profile's syntax colors.
- 2026-10-26: The components copied shadcn's Nova preset at a 10px radius. We moved to Luma at 4px after comparing the presets on the bench.
