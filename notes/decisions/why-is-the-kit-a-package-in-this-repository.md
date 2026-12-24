---
title: Why is the kit a package in this repository?
about: [efb-app/kit]
date: 2026-12-16
rests_on: []
code: [src/packages, src/packages/ui/package.json, src/packages/ui/palette/palette.ts, src/packages/crew/package.json, src/packages/signature/package.json, tools/map-check.ts]
---

Because nearly every change to one of Dual Input's screens changes the kit too, and nothing outside Dual Input uses it. Keeping it in Dual Input's own repository means a screen and the kit change in one commit and get reviewed as one diff. It's still a real npm package, `@dualinput/ui` in `src/packages/ui`, which our pages import by that name, so it could move to a repository of its own without a rewrite if anything else ever needed it.

The [kit](../../parts/efb-app/kit.md) is our own set of React components that every screen draws with: the [EFB app](../../parts/efb-app.md), the [banner](../../parts/efb-app/banner.md), and the tray app's window. Why we built a kit of our own at all is [a note of its own](why-do-our-screens-draw-with-react-and-a-kit-of-our-own.md).

## What `@dualinput/ui` holds

Its `package.json` gives it three entry points:

| Import | File | Holds |
| --- | --- | --- |
| `@dualinput/ui` | `src/index.ts` | The components: controls such as buttons, switches, and the tab bar, surfaces such as cards, popovers, and toasts, and the scrolling and motion pieces. Also the kit's root, which sets its scale and Reduce motion, and Dual Input's glyph and mark |
| `@dualinput/ui/palette` | `palette/palette.ts` | Dual Input's colors as hex, for the dark apps and a light palette for pages outside the sim; the CSS variables a kit root sets; and the Tailwind config that builds every page's stylesheet on msfs-tailwind |
| `@dualinput/ui/kit.css` | `src/kit.css` | The kit's own reset, scoped to its root, and its fonts |

The palette is an entry point of its own because it's read in Node, by the build that writes each page's stylesheet, and it brings in Tailwind, which no page should bundle. Code outside the sim reads it too: `tools/icons.ts` draws Dual Input's icons from it, and the docs site copies its colors into its own theme. Why the colors are what they are is in [why the apps look the way they do](why-do-the-apps-look-the-way-they-do.md).

The package is marked `private`, at version 0.0.0, and names React 19.2.7, React DOM, and lucide-react 1.61.0 as peer dependencies, so every page uses the one copy installed at the repository's root. npm finds the packages through the root `package.json`, whose workspaces are `src/packages/*` and the docs site, so one lockfile at the root holds them all.

## Why not a repository of its own

msfs-tailwind, the Tailwind preset the kit builds on, does have a repository of its own, so the two choices are worth comparing. That preset is useful to anyone building pages for the sim's browser engine, and it changes only when a test finds something new about the engine ([why](why-does-the-kit-use-tailwind-3-through-a-preset-of-our-own.md)). The kit is the opposite: every new screen, and every feature that adds a part to the EFB app, changes it, and only Dual Input uses it. In a repository of its own, each of those changes would be two pull requests and an update, and a reviewer would see the screen and its components apart.

## Its name

The `@dualinput/` scope says whose package it is. A bare `ui` would read as a library from someone else, and npm's registry already has a package by that name (`ui` 0.2.4, as of 2026-10-25). The package is never published, so the scope needs no account on npm.

## The packages beside it

`src/packages/` holds code that the apps' pages draw with and that belongs to none of them. The kit was the first. Two more sit beside it now:

- **`@dualinput/crew`**: a pilot's head and the Ready button with its countdown. The EFB app and the banner both draw them, and neither page's code may import from the other's, so what both draw has to live in a package. It builds on the kit.
- **`@dualinput/signature`**: the handwritings people sign a profile's notes in, and the drawing of a signature. The EFB app draws signatures on the authors' notes, and so do the pages of [the bot that takes profile submissions](../../parts/profiles/submission-bot.md). Its second entry point, `@dualinput/signature/hand`, needs no React, so the bot's server code can read a signature with it alone.

## What may import what

`tools/map-check.ts`, the check that holds the rules on which code may use which, has two rules for these packages:

- **`packages`**: a package may import only other packages. Only the pages' shells (the EFB app's, the banner's, and the tray app window's), a feature's sections of the EFB app or the tray app's window, and the programs and tools may import a package.
- **`pages-apart`**: the EFB app's, the banner's, and the window's shells may not import each other.

So a feature's part in the EFB app may import:

- its own feature's code;
- the EFB app's shell, `src/platform/efb-shell`;
- the message crate's TypeScript types, its own feature's and the platform's;
- any package in `src/packages/`, the kit among them.

Code that several parts share goes in the shell or in a package. How a part plugs into the app is in [how a feature shows itself in the EFB app](../how-it-works/how-does-a-feature-show-itself-in-the-efb-app.md).

## Left open

Whether some of our other libraries or tools belong in `src/packages/` too, which a later look over the repository's layout may answer.

## History

- 2026-12-16: `src/packages/` held the kit and `@dualinput/crew`. `@dualinput/signature` joined them with the authors' notes and their signatures.
