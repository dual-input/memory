---
title: How much of Tailwind 3's output does Coherent GT keep?
about: [sim/coherent-gt]
date: 2026-10-25
evidence: measured
seen_on: [MSFS 2024 Steam build 26058316, MSFS 2024 on 2026-10-25, tailwindcss 3.4.19, autoprefixer 10.6.1]
code: [src/packages/ui/palette/palette.ts, tools/lib/css.ts]
---

82% of its utilities, once its colors are written as `rgba()` and autoprefixer adds the `-webkit-` forms the engine needs, and every common variant but `focus-visible` and `has-`. What it drops falls in about 25 families of utilities, such as `gap-`, `inset-`, and the logical ones like `ps-` and `start-`, which a page can do without. Tailwind is the library of CSS classes our screens are styled with, and [Coherent GT](../../parts/sim/coherent-gt.md) is the browser engine the sim draws its pages with.

Tailwind 4's output draws nothing there at all, which is why we measured version 3 ([why the kit uses Tailwind 3](../decisions/why-does-the-kit-use-tailwind-3-through-a-preset-of-our-own.md)).

## How p17 graded it

p17 ran with no sim on 2026-10-25. It built Tailwind 3.4.19, then ran autoprefixer 10.6.1 for Chrome 49 and Safari 10, and graded every declaration of the output against p14's measurements. p14 had tested CSS item by item in the sim's own page at the main menu, on MSFS 2024 Steam build 26058316, earlier that day (`experiments/areas/architecture/results/p14-coherent-css-full-2026-10-25-09-20-25.json`). A value the engine parses but ignores in layout, such as `column-gap`, counts as dropped.

| Build | Declarations | Kept | Covered by a kept `-webkit-` twin | Dropped | Untested |
| --- | --- | --- | --- | --- | --- |
| Every utility, through a safelist of everything, with no variants | 28,327 | 22,400 | 704 | 4,890 | 333 |
| shadcn Nova's components, as they come | 759 | 597 | 4 | 141 | 17 |

The 82% is the kept and the covered together, 23,104 of 28,327. A third build put each variant on `underline`, to grade the variants alone. The run is `experiments/areas/interface/results/p17-tailwind3-2026-10-25-11-05-39.txt`, which lists what was dropped by property, selector, or value with examples of each, and the `.json` beside it holds the grade of every declaration.

The untested are what p14 didn't cover: `-webkit-` properties Tailwind and autoprefixer write, such as `-webkit-backdrop-filter` and `-webkit-margin-start`, Firefox's `-moz-` selectors from Tailwind's reset, and `::-webkit-file-upload-button`.

## Colors

Tailwind 3 writes a color as `rgb()` with spaces and a slash, such as `rgb(116 212 255 / 0.8)`, and the engine drops it. 336 rules of the full build still came out that way, such as `divide-transparent/10`. The config p17 tested writes each color as `rgba(var(--primary-rgb), <alpha-value>)`, around a custom property holding the color's three numbers separated by commas, so `bg-primary/80` comes out as `rgba(var(--primary-rgb), 0.8)`, which the engine keeps. Our preset does the same today through `colorVar`, around a property named for the color alone, so `bg-primary/80` comes out as `rgba(var(--primary), 0.8)` (`src/packages/ui/palette/palette.ts`).

## Autoprefixer

Its `-webkit-` twins turned 576 dropped declarations into covered ones. `select-none` works through `-webkit-user-select` beside `user-select`, and `underline` through the `-webkit-` form of `text-decoration-line`.

## What it drops

The dropped utilities fall in about 25 families:

- the logical ones: `ps-`, `pe-`, `ms-`, `me-`, `start-`, `end-`, `border-s-`, `border-e-`, `rounded-s-`, and `rounded-e-`;
- `gap-` and `gap-y-`, which the engine drops, and `gap-x-`, which it parses and ignores;
- `inset-`, though `top-`, `left-`, `right-`, and `bottom-` work;
- `aspect-`, `backdrop-`, `accent-`, `caret-`, and `contain-`;
- the `scroll-` margins and paddings, `snap-`, `scroll-smooth`, and `overscroll-`;
- `decoration-` thickness and color, and `underline-offset-`;
- `text-wrap`, `text-nowrap`, `text-balance`, and `text-pretty`;
- `h-dvh` and the other new viewport units, `svh`, `lvh`, `dvw`, `svw`, and `lvw`;
- `sticky`, `flow-root`, `contents`, `grid-cols-subgrid`, `overflow-clip`, `touch-none`, and a few one-offs such as `float-start` and `whitespace-break-spaces`.

`space-x-` and `space-y-` stand in for `gap-`, and `top-0 left-0` for `inset-0`. Tailwind's own reset also loses three rules, which are written with `:where()`, and the `font-variation-settings` it sets.

## Variants

Graded on `underline`:

- **Kept:** `hover`, `focus`, `focus-within`, `active`, `visited`, `disabled`, `enabled`, `checked`, `indeterminate`, `required`, `invalid`, `read-only`, `placeholder-shown`, `empty`, `target`, `first`, `last`, `only`, `odd`, `even`, `first-of-type`, `group-hover`, `peer-checked`, `placeholder`, `selection`, `before`, `after`, `open`, `aria-*`, `data-[...]`, `supports-[...]`, `motion-safe`, `motion-reduce`, `print`, `portrait`, `landscape`, the breakpoints `sm` to `2xl`, `max-md`, `min-[400px]`, and `*`.
- **Dropped:** `focus-visible`; `has-[...]` and `group-has-[...]`, since the engine drops `:has()`; `marker`; `dark`, `contrast-more`, and `forced-colors`, whose media queries it drops; and `rtl` and `ltr`, for the `:where()` they write.
- **Untested:** `file`.

## shadcn Nova

Nova is a style of shadcn's components, which the desktop app's design was to use at the time, so p17 graded whether one set of components could serve the sim too. Of its 558 class names, Tailwind 3 builds 354. The other 204, 37%, are Tailwind 4's own syntax, which version 3 doesn't know: data variants with no brackets such as `data-open:`, `has-data-*`, `in-data-*`, `not-*`, `**:`, a custom property written as `p-(--card-spacing)`, `ring-3`, `outline-hidden`, `rounded-4xl`, and container queries. Of what it builds, the 141 dropped declarations are mostly `:has()`, 15 rules, `dark:`, 12, `gap`, 11, and `:focus-visible`, 8, with `min()` and `inset` among the rest.

So moving Nova to Tailwind 3 would rewrite much of each component's list of classes, since much of how it styles a state rests on `:has()` and `:focus-visible`. We built a kit of our own instead ([why our screens draw with React and a kit of our own](../decisions/why-do-our-screens-draw-with-react-and-a-kit-of-our-own.md)).

## In an EFB app, without Tailwind's reset

The same day, p19 drew p18's test page inside an app of ours in the sim's [EFB](../../parts/sim/efb.md), styled with Tailwind 3 as p17 tuned it and kept inside the page's own root, `#dualinput-p18`. Tailwind's reset was left out, since it styles every element of the page and would restyle the EFB and its other apps. The cards, the chips, the primary button, and a bar bound to a value all drew, but no border did, since the reset is what gives every element `border-style: solid`, and Tailwind's `border` sets only a width. The kit now carries a reset of its own, scoped to its root, that sets it (`src/packages/ui/src/kit.css`). The run is `experiments/areas/interface/results/p19-efb-input-2026-10-25-12-28-43.txt`, with its screenshot.

## What grading doesn't show

- **Paint.** p14 read what the engine parses and lays out, not what it draws, so a kept declaration can still draw wrong. Some do, such as a transform blurring text and SVG drawn at the wrong size ([what zoom does to a page](what-does-zoom-do-to-a-page-in-coherent-gt.md), [what Coherent GT gets wrong in SVG](what-does-coherent-gt-get-wrong-in-svg.md), and [where it lays out a page unlike a browser](where-does-coherent-gt-lay-out-a-page-unlike-a-browser.md)).
- **The page it runs in.** The grades come from the main menu's page. The SDK's CoherentGT Debugger later found that page and the EFB's answering apart on at least three of p14's items: two media queries on the frame's shape, and one layout case on `box-sizing` ([how closely the debugger matches the sim](how-closely-does-the-sdks-coherentgt-debugger-match-the-sim.md)).
- **The stylesheets around our page.** The sim's own rules reach our elements in the EFB and in panels ([what the sim's stylesheets set around our pages](what-do-the-sims-stylesheets-set-around-our-pages.md)).
- **Rules Tailwind writes only with some settings.** With `important` set to our root, Tailwind wraps some selectors in `:is()`, which the engine drops along with the whole rule. p17 didn't use that setting, and `tools/lib/css.ts` unwraps them.

## What came of it

The preset, msfs-tailwind, writes colors this way, runs autoprefixer, and turns off the dropped families so no class that draws nothing can be used, and the Coherent GT check fails a build that uses one anyway ([why the kit uses Tailwind 3 through a preset of our own](../decisions/why-does-the-kit-use-tailwind-3-through-a-preset-of-our-own.md)).
