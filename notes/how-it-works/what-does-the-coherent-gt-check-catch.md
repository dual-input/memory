---
title: What does the Coherent GT check catch?
about: [sim/coherent-gt, architecture/in-the-sim]
date: 2026-11-01
code: [tools/coherent-hook.ts, tools/lib/in-sim.ts, tools/lib/pages.ts, tools/check.ts, tools/dev.ts, tools/css.test.ts]
---

JavaScript the sim's browser engine can't parse, built-ins and web APIs it lacks, and any CSS we haven't measured it keeping, in every script and stylesheet Dual Input puts in the sim. It finds them as we write the code, where the sim would only show a dead page or a wrong layout.

The engine is [Coherent GT](../../parts/sim/coherent-gt.md), which draws the sim's menu, its EFB (the tablet in the cockpit), its panels, and the cockpit's own displays. Two notes list what it takes: [its JavaScript](../findings/what-javascript-does-coherent-gt-run.md) and [its CSS](../findings/what-css-does-coherent-gt-keep.md). The check is a program that holds the same lists. It lives in a repository of its own, `dual-input/coherent-checks`, published as it is, with no support, so anyone who builds for the sim can use it. Our `package.json` installs it from GitHub, and the lockfile pins the commit.

## What it looks for

| In | It fails | How it finds it |
| --- | --- | --- |
| JavaScript | Syntax newer than ES2017, the language's 2017 edition | It parses the file as ES2017, and stops at the first error |
| JavaScript | Regex features newer than ES2017 | It parses the pattern of each regex, and of each `new RegExp("…")` with a fixed string, which is where our compiler puts the ones it can't handle |
| JavaScript | Built-ins and web APIs the engine lacks, or has on some of its pages only | By name: a global such as `ResizeObserver` or `Intl`, a member such as `Object.fromEntries`, or a method such as `.flat()` |
| CSS | Every property, value, selector, and at-rule that p14, our measurement of the engine's CSS, didn't find it keeping | It parses the stylesheet, and compares each part with the list |
| CSS | `column-gap`, `justify-content: end`, and `display: contents` | By name, since the engine reads them and then ignores them |

Each finding names the built file, and the line and column in it. In a script built from TypeScript, it then names the line of the source it came from. A stylesheet and our copy of the sim's cockpit script have no such line to name.

**A method is matched by its name alone,** since built code no longer says what type anything is. So a field of our own called `at` fails as `Array.prototype.at` would, and needs another name. That's why a pointer gesture's place on the screen is called `point` (`src/engines/messages/src/pointer_sync.rs`).

**It's a little stricter than the engine.** Object rest (`{ a, ...rest }`), invalid escapes in a tagged template, and `import()` all parse in the sim, and fail here. In TypeScript that makes no difference to object rest, which our build compiles away. A plain `.js` file has to do without them.

## When it runs

| When | On what | What a finding does |
| --- | --- | --- |
| After an AI agent edits a file, through a hook in Claude Code (`tools/coherent-hook.ts`) | A script of an experiment's, alone. For our code in the sim, everything we ship there, built again | Goes back to the agent. It never stops an edit |
| `node tools/build.ts` | Everything we ship into the sim | Fails the build |
| `node tools/check.ts`, which also runs on GitHub for each pull request that changes code | The same | Fails the check |
| `node tools/dev.ts`, the loop we build pages in | The page being worked on, if it runs in the sim | Prints, and carries on |
| The tests, in `tools/css.test.ts` | The stylesheet of our [kit](../../parts/efb-app/kit.md) | Fails the test |

"Everything" is each `.js` and `.css` file that `buildPages` in `tools/lib/pages.ts` makes, including our copy of the sim's own cockpit script. Each script also goes through `node --check`, which finds broken syntax but accepts anything Node runs, so it passes `?.`.

## Running it yourself

```sh
node tools/coherent-hook.ts src/platform/banner/src/stack.tsx
```

Name any files. It exits with 1 if it finds something.

- **A file of our code in the sim** builds and checks everything we ship there.
- **Any other `.js` file** is checked alone.
- **Anything else is skipped, with no word and an exit of 0.** That includes a `.css` file outside our code in the sim, so a clean exit there means nothing. For a stylesheet, run the check itself: `node node_modules/coherent-checks/dist/main.js app.css`.

`tools/lib/in-sim.ts` says which folders count as our code in the sim. It leaves out `src/packages/signature`, which the EFB app draws pilots' signatures with, so an edit there isn't checked until the next build or `node tools/check.ts`.

## Why one list says no and the other says yes

For JavaScript, the check holds what the engine lacks. For CSS, it holds what the engine keeps, and fails the rest.

Coherent GT drops CSS it can't read without an error. A list of what it drops would pass everything we never tried, which is where a silent drop hides. A list of what it keeps fails that CSS while someone is writing it, and they can measure it then. We chose this on 2026-10-25, after p14 found 250 properties the engine drops that a current browser keeps.

JavaScript needs that less. Parsing as ES2017 already refuses all newer syntax, tried or not, and a missing built-in throws an error when it's used. And with methods matched by name, a list of allowed names would fail nearly every name of our own.

## What it lets a package do

Packages often bring their own version of a built-in for old browsers, which is fine here. Four rules let those through:

1. A file that defines a name can use it.
2. Testing for a name isn't using it, as in `typeof X`, `"x" in y`, or `if (y.x)`, and neither is what the test guards.
3. A method of a class or object that the same file declares isn't the built-in.
4. Anything else goes in the check's data with a reason, never in a comment, since a built file loses its comments.

`Object.hasOwn || function …` fits none of the first three, so it fails. None of our bundles had one when we built the check, on 2026-10-22.

## What it can't see

- **An `await` right after an operator,** as in `if (!await x)`. It's valid ES2017, and the engine [rejects it anyway](../findings/what-javascript-does-coherent-gt-run.md#an-await-after-an-operator), with the whole file. Nothing we run catches this, so put the awaited value in a `const` first.
- **CSS in a component's `style`.** Only stylesheets are checked, and our pages set a lot of styles inline. The same goes for a style set from code.
- **Scripts inside an HTML file,** such as the few lines that load our menu script.
- **A regex whose pattern is put together as the code runs.**
- **A newer built-in we never tried,** such as `Object.groupBy`. In our TypeScript, the type check catches it. In a package or a plain `.js` file, nothing does.
- **A built-in under another name,** as in `const O = Object; O.fromEntries(x)`. The first version missed these, and the check's README lists today's gaps.
- **How anything looks.** CSS that's kept can still [come out differently](../findings/where-does-coherent-gt-lay-out-a-page-unlike-a-browser.md) than in a browser.

## Adding something the engine turns out to run

1. Add a sample to the measurement: `p09-coherent-syntax.mjs` for JavaScript, `p14-coherent-css-full.mjs` for CSS, both in `experiments/areas/architecture/`. Run it in the sim, and keep its results.
2. Change the lists in `dual-input/coherent-checks`, and push.
3. Run `npm update coherent-checks` here, which moves the pinned commit. Our [Tailwind preset](../decisions/why-does-the-kit-use-tailwind-3-through-a-preset-of-our-own.md) is tested against the same lists.
4. Update the note on [JavaScript](../findings/what-javascript-does-coherent-gt-run.md) or [CSS](../findings/what-css-does-coherent-gt-keep.md).

## Why it's a tool of our own

Nobody maintained a set of rules for this engine when we looked, on 2026-10-09. ESLint, the usual tool, came closest with its plugin for newer JavaScript, eslint-plugin-es-x. On one 2.5 MB bundle it took 1,358ms where an early version of ours took 458ms, it had no rule for a web API or `Intl`, and its strictest mode raised 172 false alarms. It would have brought in 80 packages, where ours needed 9. It also couldn't check our source, since its TypeScript support refused TypeScript 7 (measured 2026-10-18).

The finished check read a 2.7 MB bundle in 656ms, and the hook answered an edit in 293ms (measured 2026-10-22). Back then the hook built two files. It now builds the EFB app and the banner too, and we haven't timed it since.

## Where to check

- **The comparison with ESLint:** `experiments/areas/build/results/2026-10-18-coherent-gt-check-blocks.txt`.
- **The finished check's times:** `experiments/areas/core/results/2026-10-22-stage-5-budgets.txt`.
