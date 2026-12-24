---
name: Coherent GT
also: [CoherentGT, browser engine, CoherentGT Debugger, the SDK's debugger, zoom, canvas, SVG, CSS, fonts, Tailwind]
date: 2026-12-24
replaces: [record/areas/architecture/coherent-gt.md, record/decisions/030-in-sim-code-es2017-esbuild.md, record/decisions/031-coherent-gt-check-tool.md]
---

Coherent GT is the browser engine the sim draws its [pages](pages.md) with: its menu, its toolbar, its EFB, its in-game panels, and the instruments in every cockpit. Its user agent says Chrome 49, but what it parses, runs, and draws matches no browser, so what it does had to be measured.

Every page Dual Input puts in the sim is written for it. Look a feature up in the two lists below before you use it in a panel. The other notes are what we found as we built our pages: how it scales and draws a page, where it lays one out unlike a browser, and how well the SDK's own copy of it stands in for the sim.

## What it runs

- [What JavaScript does Coherent GT run?](../../notes/findings/what-javascript-does-coherent-gt-run.md) Everything up to ES2017, and almost nothing newer.
- [What CSS does Coherent GT keep?](../../notes/findings/what-css-does-coherent-gt-keep.md) Most older CSS, and little of what's newer. It drops the rest without an error.
- [Why is our code in the sim compiled to ES2017?](../../notes/decisions/why-is-our-code-in-the-sim-compiled-to-es2017.md)
- [What does the Coherent GT check catch?](../../notes/how-it-works/what-does-the-coherent-gt-check-catch.md) What the engine can't run, in every script and stylesheet we put in the sim.

## How it draws

- [What does zoom do to a page in Coherent GT?](../../notes/findings/what-does-zoom-do-to-a-page-in-coherent-gt.md) It scales the page with sharp text, though a height can read back a pixel off.
- [What does a canvas draw in Coherent GT?](../../notes/findings/what-does-a-canvas-draw-in-coherent-gt.md) Shapes and gradients, but no pixels, and no 3D.
- [What does Coherent GT get wrong in SVG?](../../notes/findings/what-does-coherent-gt-get-wrong-in-svg.md) Dashes, smooth edges, and once, an icon's new color.
- [Where does Coherent GT lay out a page unlike a browser?](../../notes/findings/where-does-coherent-gt-lay-out-a-page-unlike-a-browser.md)
- [Which font files do the sim's pages load?](../../notes/findings/which-font-files-do-the-sims-pages-load.md) TTF, and not WOFF2.
- [How much of Tailwind 3's output does Coherent GT keep?](../../notes/findings/how-much-of-tailwind-3s-output-does-coherent-gt-keep.md) 82% of its utilities, once its colors are adjusted.

## What crashes it

- [Why did the instrument inspector crash the sim on the PMS50 GTN 750?](../../notes/findings/why-did-the-instrument-inspector-crash-the-sim-on-the-pms50-gtn-750.md) It took the source of the sim's own classes with `toString()`, which no code of ours in a panel may do.

## Without the sim

- [How closely does the SDK's CoherentGT Debugger match the sim?](../../notes/findings/how-closely-does-the-sdks-coherentgt-debugger-match-the-sim.md) Closely enough to build our pages in, which `tools/dev.ts` does.
