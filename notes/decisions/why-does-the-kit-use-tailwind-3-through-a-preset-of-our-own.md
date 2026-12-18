---
title: Why does the kit use Tailwind 3 through a preset of our own?
about: [efb-app/kit]
date: 2026-10-25
rests_on: [how-much-of-tailwind-3s-output-does-coherent-gt-keep]
code: [src/packages/ui/palette/palette.ts, tools/lib/css.ts, tools/css.test.ts]
---

Because Coherent GT, the browser engine the sim draws its pages with, drops parts of the CSS Tailwind writes, and the preset changes what Tailwind writes so the engine keeps it. Tailwind 4's output doesn't draw there at all. Tailwind 3's mostly does once it's adjusted, and msfs-tailwind is our preset that adjusts it. The [kit](../../parts/efb-app/kit.md)'s Tailwind config starts from it (`tailwindConfig` in `src/packages/ui/palette/palette.ts`).

What the engine keeps and drops is kept in notes of its own. This note says only what the preset rests on.

## What msfs-tailwind changes

- **Colors** are written as `rgba()` around a custom property that holds the color's red, green, and blue values separated by commas, so `bg-primary/80` comes out as `rgba(var(--primary), 0.8)`. Tailwind 3 writes a color as `rgb()` with spaces and a slash, which the engine drops. The kit's colors go in through the preset's `colorVar`.
- **Autoprefixer** adds the `-webkit-` form beside each property that needs one, so `select-none` and `underline`, among others, still work.
- **Utilities the engine drops are turned off**, so a class that would draw nothing can't be used by mistake. Among them are `gap-`, `inset-`, `aspect-`, the logical ones such as `ps-` and `start-`, `sticky`, and `contents`. Space between items comes from `space-x-` and `space-y-` instead, and positions from `top-0 left-0`.

With those changes, Coherent GT keeps 82% of Tailwind 3's utilities, and every common variant except `focus-visible` and `has-`. That figure comes from p17, which built every utility of Tailwind 3.4.19 with no sim and graded each declaration against what p14 had measured the engine keeping (2026-10-25, `experiments/areas/interface/results/p17-tailwind3-2026-10-25-11-05-39.txt` and `.json`). p14 tested the whole of CSS in the sim's own pages on MSFS 2024 Steam build 26058316, at the main menu, on the same day (`experiments/areas/architecture/results/p14-coherent-css-full-2026-10-25-09-20-25.txt` and `.json`).

## What stays in Dual Input

Some steps are about how Dual Input's pages share the EFB's page with other apps, not about the engine, so they're ours rather than the preset's. Our stylesheet lives in the same page as the EFB and its other apps, so every rule of ours has to stay inside our root, the element with the class `dualinput-ui`:

- The Tailwind config sets `important` to that root, so a class of ours that shares a name with one of theirs, such as `hidden`, can only reach what's inside it.
- `tools/lib/css.ts` then runs three steps after Tailwind. It turns each `rem` into pixels, since `rem` counts from the EFB's font size, not ours. It moves Tailwind's defaults from every element (`*`) to our root and what's inside it. And it unwraps the `:is()` that the `important` setting makes Tailwind wrap some selectors in, since the engine drops `:is()` and the whole rule with it.
- `tools/css.test.ts` builds the kit's stylesheet, checks it passes the Coherent GT check, and checks that every rule in it starts at our root.

## Where it lives

msfs-tailwind is a repository of its own, `dual-input/msfs-tailwind`, and Dual Input's `package.json` installs it from GitHub, with npm's lockfile pinning the commit. We made it a separate repository because it's useful to anyone building for Coherent GT, not just to Dual Input. It changes only when a test finds something new about the engine, so pushing a change there and running `npm update` here costs little.

The measurements behind it live in one place: the Coherent GT check, which is also its own repository, `dual-input/coherent-checks`, installed the same way. The check's data holds the lists of what p14 measured the engine keeping, and msfs-tailwind's test reads those lists from the check's package rather than keeping a copy. The check is published as it is, with no support. Our build runs it on every JavaScript and CSS file we put in the sim.

## Why not Tailwind 4

Tailwind 4 puts its theme, its base, and its utilities inside `@layer` blocks, and gives every default color in oklch (read in tailwindcss 4.3.3). Coherent GT drops every rule inside `@layer` and every oklch color, so none of Tailwind 4's output draws, and shadcn's theme, which is in oklch too, goes with it (p13, MSFS 2024 Steam build 26058316, at the main menu, 2026-10-25, `experiments/areas/architecture/results/p13-coherent-css-2026-10-25-08-34-27.txt` and `-08-35-47.txt`).

The docs site is the one thing of ours on Tailwind 4, since its framework, Fumadocs, supports no other version. It's a website, not a screen in the sim.

[Why our screens draw with React and the kit at all](why-do-our-screens-draw-with-react-and-a-kit-of-our-own.md) is a note of its own.
