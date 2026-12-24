---
title: Why is our code in the sim compiled to ES2017?
about: [sim/coherent-gt, architecture/in-the-sim]
date: 2026-11-01
rests_on: [what-javascript-does-coherent-gt-run]
code: [tools/lib/pages.ts, src/sim-package/pages/tsconfig.json]
---

ES2017, JavaScript's 2017 edition, is the newest one the sim's browser engine runs nearly all of, and a file with one piece of newer syntax it rejects doesn't run at all.

That engine is [Coherent GT](../../parts/sim/coherent-gt.md). It runs all [the code Dual Input puts in the sim's pages](../../parts/architecture/in-the-sim.md): the [EFB app](../../parts/efb-app.md), the [banner](../../parts/efb-app/banner.md), a script in the sim's menu, and [the code in the cockpit's panels](../how-it-works/how-does-a-cockpit-panel-get-its-panel-modules.md). We write nearly all of it in current TypeScript, and the build turns newer syntax, such as `?.` and `{ ...o }`, into older syntax that does the same. The rest is plain JavaScript that goes in as written: the lines we add to the sim's cockpit script (`src/platform/panel-bridge/vcockpit/`), and the few that load our menu script.

We decided this on 2026-10-09, after [measuring what the engine runs](../findings/what-javascript-does-coherent-gt-run.md): everything we tried from ES2017 and earlier, and almost nothing from later editions.

## How it's set

Two tools share the work:

- **esbuild compiles and bundles.** `buildPages` in `tools/lib/pages.ts` builds each TypeScript script with `target: "es2017"`. The target applies to every file that goes into a bundle, so a package from npm, such as React, is compiled down along with our own code.
- **TypeScript checks the types.** Each `tsconfig.json` for code in the sim has `"target": "es2017"` and `"lib": ["es2017", "dom"]`. The `lib` is the list of built-ins TypeScript believes in, so using a later one, such as `Object.fromEntries`, fails the type check. esbuild wouldn't help there, since it compiles syntax and adds no built-ins.

There are 16 of those files: in each feature's and platform unit's `efb/` or `panel/` folder, and in `src/engines/page-client`, `src/packages/{crew,signature,ui}`, `src/platform/{banner,efb-shell,panel-bridge}`, and `src/sim-package/pages`. New code for the sim needs the same two lines. Code that runs elsewhere, such as the tray app's window, the VS Code extension's panels, and our tests, has a later target of its own.

We tested the pair before settling on it. One module that used `?.`, `??`, `??=`, a static and a `#private` field, object spread and rest, and a numeric separator ran in the EFB's page and in a cockpit panel, and passed each of its checks.

## What it was chosen over

| Option | Why not |
| --- | --- |
| A target of ES2018 or later | It would leave object spread as written, which the engine rejects |
| esbuild's `safari11` target, which FlyByWire, the maker of a free A320, has in one of its build scripts as the closest to this engine | esbuild refused to compile object rest in a function's parameters for it |
| The way the MSFS Avionics Framework, the sim's own library for cockpit displays, is built: TypeScript, then the bundler Rollup | It compiles only its own files, so a package from npm would reach the engine as its author wrote it |

Others building for this engine had landed in the same place. When we looked on 2026-10-09, the framework, FlyByWire's TypeScript, and every other project whose settings we read compiled to ES2017 or near it, and none went higher. The sim's documentation names no edition. The engine's makers last named one for version 2.0.1.3, in December 2017, which added ES2015 and ES2016 by [their changelog](https://coherent-labs.com/posts/changelog-coherent-gt/), and nothing in it through June 2023 names a newer one. We found no published list of what the engine runs.

## What it doesn't cover

Compiling to ES2017 and checking the types still lets some code through that fails in the sim:

- newer regex features, which neither tool rewrites into something the engine runs;
- web APIs the engine lacks, such as `ResizeObserver`, since TypeScript's `dom` list has them all;
- `Intl`, which TypeScript counts as older than ES2017;
- built-ins used by a package, or by one of our plain JavaScript files, since the type check doesn't look inside those.

[The Coherent GT check](../how-it-works/what-does-the-coherent-gt-check-catch.md) reads the built files for these. One thing gets past both: an `await` right after a `!`, which is valid ES2017 and which the engine [still rejects](../findings/what-javascript-does-coherent-gt-run.md#an-await-after-an-operator).

## `for`-`of` loops stay as written

The framework's build also rewrites `for`-`of` loops into index loops, and array destructuring, such as `const [a, b] = pair`, into indexed reads, since its makers say Coherent GT runs both slowly. Ours does neither:

- Their rewriting tool needs TypeScript 5's type checker, which neither esbuild nor TypeScript 7 can give it.
- Their own published bundle still has 140 `for`-`of` loops the tool couldn't rewrite.
- We found no measurement anywhere of what one costs in this engine.

So write `for`-`of`, and change a loop to an index loop where a measurement shows it's a slow one.

## History

- 2026-11-01: `lib` also had `DOM.Iterable` and `ES2021.WeakRef`, as the framework's build sets it, since our pages were going to bundle a copy of the framework. They [draw with React and our own kit](why-do-our-screens-draw-with-react-and-a-kit-of-our-own.md) instead. The engine does have `WeakRef`, but nothing of ours in the sim uses it. The EFB app and the tray app were also only going to share logic, and now they share the kit too.
