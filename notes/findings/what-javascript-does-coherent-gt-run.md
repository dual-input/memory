---
title: What JavaScript does Coherent GT run?
about: [sim/coherent-gt]
date: 2026-11-17
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, A2A PA-24]
code: [src/sim-package/pages/world-map.ts]
---

Everything we tried from the language's 2017 edition, ES2017, and earlier, but for an `await` right after a `!`. Of anything newer, it runs only object rest, a small change to template literals, and one built-in, `WeakRef`. The tables below list each thing we tried.

[Coherent GT](../../parts/sim/coherent-gt.md) is the browser engine the sim draws its [pages](../../parts/sim/pages.md) with: the menu, the toolbar, the EFB (the tablet in the cockpit), the in-game panels, and the cockpit's own displays. Its user agent says Chrome 49, and its makers last compared it to Safari 10.1.2, but its features match neither, so go by these lists.

Our TypeScript can still use most newer syntax, since our build compiles it to ES2017 before the sim reads it ([why](../decisions/why-is-our-code-in-the-sim-compiled-to-es2017.md)). It can't use a newer built-in, web API, or regex feature, which compiling doesn't add. [The Coherent GT check](../how-it-works/what-does-the-coherent-gt-check-catch.md) finds nearly all of those in our code.

## Syntax

**A file with one piece of syntax the engine rejects doesn't parse, and none of it runs.**

### What parses

| Edition | Syntax |
| --- | --- |
| ES2015 | `let` and `const`, arrow functions, classes with getters and statics, `extends` and `super`, extending `Error`, template literals, tagged templates, destructuring with defaults, default and rest parameters, spread in calls and arrays, computed keys, shorthand properties and methods, `for`-`of`, generators, `new.target`, `super` in an object's methods, binary and octal literals, the `u` and `y` regex flags |
| ES2016 | `**` |
| ES2017 | `async` functions, arrows, and methods, `await`, trailing commas in calls |
| ES2018 | Object rest (`const { a, ...rest } = o`), invalid escapes in a tagged template |
| ES2020 | `import()` parses, but we never ran one |

### What doesn't

"Compiled" says whether the feature ran in the sim once TypeScript or esbuild had compiled it to ES2017.

| Edition | Syntax | What the console says | Compiled |
| --- | --- | --- | --- |
| ES2018 | Object spread, `{ ...o }` | "Invalid destructuring assignment target." | Runs |
| ES2018 | `for await` | "Unexpected identifier 'await'. Expected '(' to start a for-loop header." | Not tried |
| ES2018 | Async generators | "Unexpected token '*'" | Not tried |
| ES2018 | Regex named groups, `(?<y>…)` | "Invalid regular expression: unrecognized character after (?" | Still fails |
| ES2018 | Regex lookbehind, `(?<=…)` | "Invalid regular expression: unrecognized character after (?" | Still fails |
| ES2018 | Regex unicode property escapes, `\p{…}` | "Invalid regular expression: invalid escaped character for unicode pattern" | Not tried, but most likely still fails |
| ES2018, ES2022 | The `s` and `d` regex flags | "Invalid regular expression: invalid flags", but only when the line runs, so the file works until it gets there | `s` still fails, and most likely `d`, which we didn't try |
| ES2019 | `catch` with no binding, `catch { }` | "Unexpected token '{'. Expected '(' to start a 'catch' target." | Not tried |
| ES2019 | A raw U+2028 in a string, an invisible line separator | "Unexpected EOF" | esbuild writes it as `\u2028`, which is fine |
| ES2020 | `?.` | "Unexpected token '.'" | Runs |
| ES2020 | `??` | "Unexpected token '?'" | Runs |
| ES2020 | BigInt literals, `10n` | "No identifiers allowed directly after numeric literal" | Still fails, since there's no `BigInt` |
| ES2021 | Numeric separators, `1_000` | "No identifiers allowed directly after numeric literal" | Runs |
| ES2021 | `\|\|=`, `&&=`, `??=` | "Unexpected token '?'", from a sample with `??=` first | `??=` runs, the others not tried |
| ES2022 | Class fields | "Unexpected token '='. Expected an opening '(' before a method's parameter list." | A static one runs |
| ES2022 | `#private` fields and methods, `#x in o` | "Invalid character: '#'" | A field runs, the others not tried |
| ES2022 | Static blocks | "Unexpected token '{'" | Not tried |

### An `await` after an operator

ES2017 allows `if (!await request(x))`, and Coherent GT doesn't. The menu's page rejected it on 2026-11-17 with "SyntaxError: Unexpected identifier 'request'. Expected ')' to end an 'if' condition.", and our whole menu script went with it.

The line didn't look like that in our source. We'd written `!(await request(x))`, and esbuild 0.28.2 drops those parentheses. Node accepts the result, so neither `node --check` nor the Coherent GT check found it. So put an awaited value in a `const` first, and read the `const`:

```ts
const took = await request(x)
if (!took) return
```

We've only seen it with `!` in an `if`. Treat any operator in front of an `await` the same way. The comment at the top of `src/sim-package/pages/world-map.ts` says so too.

## Built-ins

| | |
| --- | --- |
| The engine's own | `Promise`, `Map`, `Set`, `WeakMap`, `WeakSet`, `Symbol`, `Proxy`, `Reflect`, `Array.from`, `Array.prototype.find`, `Array.prototype.includes`, `Object.assign`, `Object.values`, `Object.entries`, `Object.getOwnPropertyDescriptors`, `String.prototype.startsWith`, `String.prototype.padStart`, `Number.isInteger`, `Math.trunc`, `Uint8Array`, `SharedArrayBuffer`, `Atomics`, and `WeakRef` |
| Missing | `Array.prototype.flat`, `Array.prototype.flatMap`, `Array.prototype.at`, `findLast`, `toSorted`, `Object.fromEntries`, `Object.hasOwn`, `String.prototype.at`, `String.prototype.matchAll`, `Symbol.prototype.description`, `Promise.any`, `AggregateError`, an `Error`'s `cause`, `BigInt`, `globalThis`, `FinalizationRegistry`, and `Intl`, with its `DateTimeFormat` and `NumberFormat` |
| On some pages only | `Promise.prototype.finally`, `Promise.allSettled`, `String.prototype.trimStart`, `String.prototype.replaceAll` |

The engine lacks the last row too, and scripts of the sim's fill it in on some of its pages:

| | Menu | EFB | Toolbar | Cockpit panel | In-game panel |
| --- | --- | --- | --- | --- | --- |
| `Promise.prototype.finally` | Yes | Yes | Yes | No | No |
| `Promise.allSettled` | Yes | No | Yes | No | No |
| `trimStart`, `replaceAll` | No | No | Yes | No | No |

Count on none of them, even where they work today. An aircraft's own scripts can fill things in too: FS Copilot, another shared cockpit tool, found `globalThis` and `Array.prototype.flat` in the page of the A220's displays, most likely for that reason (unverified).

## Web APIs

| | |
| --- | --- |
| Present | `MutationObserver`, `TouchEvent`, `EventTarget`, `CustomEvent`, `requestAnimationFrame`, `performance.now`, `TextEncoder`, `TextDecoder`, `URL`, `URLSearchParams`, `fetch`, `XMLHttpRequest`, `WebSocket`, `Blob`, `FileReader`, `DOMParser`, `crypto.getRandomValues`, `customElements`, `attachShadow`, `CSS.supports`, `matchMedia`, `localStorage` |
| Missing | `ResizeObserver`, `IntersectionObserver`, `PointerEvent`, `AbortController`, `queueMicrotask`, `structuredClone`, `requestIdleCallback`, `crypto.subtle`, `Worker`, `BroadcastChannel`, `indexedDB` |
| Missing, found later | `document.getAnimations` (`src/platform/efb-shell/dev/frame-rate.ts`), `WebGLRenderingContext` and `OffscreenCanvas` ([what a canvas draws](what-does-a-canvas-draw-in-coherent-gt.md)), and `getTotalLength` ([what it gets wrong in SVG](what-does-coherent-gt-get-wrong-in-svg.md)) |

- **TypeScript doesn't warn you.** Its types for the browser declare each missing API, so code that uses one passes the type check, then throws in the sim.
- **Being present isn't the same as working.** `TouchEvent` exists, yet [no touch event ever came](what-does-an-efb-app-get-from-the-mouse-and-keyboard.md) to a page in the EFB. `CSS.supports` says yes to `column-gap`, which [spaces nothing](what-css-does-coherent-gt-keep.md).
- **What our pages do instead.** With no `ResizeObserver`, they measure themselves after every render, and some a few times a second as well, since a font that loads late changes a size with no render (`src/packages/ui/src/motion/scroller.ts`). With no pointer events, a drag is followed through the window's mouse events (`src/packages/ui/src/controls/slider.tsx`).

## What the compilers let through

TypeScript 7.0.2 and esbuild 0.28.2 both compile to ES2017 without making these work:

| | TypeScript | esbuild |
| --- | --- | --- |
| Newer regex features, from a named group, a lookbehind, and the `s` flag | Leaves each as written. Its type check reports a named group (TS1503) and the `s` flag (TS1501), and says nothing about lookbehind | Turns each into a `new RegExp("…")` call, with no warning. The file parses, and the call throws when it runs |
| BigInt literals | Its type check reports them (TS2737) | Warns, and turns `10n` into `BigInt("10")`, which throws when it runs |

So a regex can pass a build and fail in front of a pilot, and has to be caught by reading its pattern, as our check does.

## How we know

p09, a script that runs samples in the sim's pages through the sim's own inspector, tried all of this on 2026-10-09, with the A2A PA-24 parked, but for the `await` above and the web APIs marked as found later. It parsed each piece of syntax on its own, then ran it and checked its value. It ran in five pages: the menu's (`mainUi`), the EFB's, the toolbar's, a cockpit panel, and an in-game panel of ours. All five gave the same answers, but for the built-ins the sim fills in.

For the "Compiled" column, it built one TypeScript file with each compiler and ran it in the EFB's page and the cockpit panel. All 7 of its checks passed with both.

- The script is `experiments/areas/architecture/p09-coherent-syntax.mjs`, and the compiled file `coherent/shared.ts` beside it.
- The results are `p09-coherent-syntax-2026-10-09-19-07-30.txt` and `p09-compilers-2026-10-09-19-30-30.txt`, in `experiments/areas/architecture/results/`. Skip p09's two earlier files from that day: in one the compiled code never ran, and the other misreports sorting.

**A sim update can change any of it,** so run p09 again after each one, with the sim in a flight. It needs nothing from the pilot, and `npm ci` once in `experiments/areas/architecture/types/`. The in-game panel it opens is a test panel of ours, which has to be in the sim first (`experiments/areas/interface/ingame/build.mjs` says how). Without it, p09 leaves that page out.

## What we don't know

- **Never tried:** `findLastIndex`, `trimEnd`, `toReversed`, `Object.groupBy`, and `Promise.withResolvers`. Expect them to be missing, as everything of their age was.
- **A raw U+2029** in a string most likely fails as U+2028 does.
- **Sorting** kept equal items in order in an array of five. We didn't try a long one.
