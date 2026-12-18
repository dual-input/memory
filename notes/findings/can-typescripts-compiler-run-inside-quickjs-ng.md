---
title: Can TypeScript's own compiler run inside QuickJS-ng?
about: [profiles/bundles]
date: 2026-11-21
evidence: measured
seen_on: [our development machine]
code: [src/engines/profile-build/src/lib.rs, src/engines/profile-build/src/driver.js]
---

Yes, unmodified, and with the same errors and output as under Node, byte for byte. TypeScript 6.0.3's `typescript.js` ran inside QuickJS-ng, a small JavaScript engine, embedded in a Rust program through rquickjs 0.14.0. It was slower than under Node, but fast enough for the profile builder, which type-checks and compiles a profile's scripts into a [bundle](../how-it-works/what-does-a-bundle-hold.md) ([how does the builder build a bundle?](../how-it-works/how-does-the-builder-build-a-bundle.md)).

All of these ran on our development machine, an AMD Ryzen 7 7800X3D.

## The probe, 2026-10-16

Probe p02, `experiments/areas/profiles/p02-typescript-in-quickjs.mjs`, loaded `typescript.js` into one QuickJS-ng runtime. It ran each of two projects 5 times on it, held in memory. Both used `noLib`, with a small library of our own in place of TypeScript's, at target ES2020. Its results are in `experiments/areas/profiles/results/p02-typescript-in-quickjs-2026-10-16-18-38-39.txt`.

| Project | Load | Each check and emit | Memory | Under Node, same driver |
| --- | --- | --- | --- | --- |
| A small one, two functions, one passing a string where `write()` takes a number | 241ms | 7.3 to 7.8ms | 35.2 MB | 3.0 to 51.7ms |
| 300 write functions, 51,172 bytes, one reading a key the state doesn't have | 242ms | 655 to 678ms | 57.1 MB | 40.8 to 120.1ms |

- **The errors and output matched Node's.** Both projects reported their one error, `TS2345` and `TS2339`, at its line and column. QuickJS-ng's diagnostics and emitted files matched Node's byte for byte.
- **A 1 MB stack was enough.** The 300-function check passed on a thread of 1 MB, with QuickJS-ng's own stack limit at 512 KB, and on every larger thread tried, up to 16 MB, in 649 to 658ms each. The builder runs on 8 MB anyway.
- **`noLib` still needs ten global types.** TypeScript needs `Array`, `Boolean`, `CallableFunction`, `Function`, `IArguments`, `NewableFunction`, `Number`, `Object`, `RegExp`, and `String` to exist, so a level's declarations declare them. Since 2026-10-24, they declare the whole of the JavaScript the sandbox runs ([what JavaScript does a write function get?](../how-it-works/what-javascript-does-a-write-function-get.md)).
- **`typescript.js` is 9,144,216 bytes**, 1,641,628 under gzip -9, and 1,160,209 under zstd -19.

The same day, we measured the alternatives on the same machine. Their raw output wasn't kept.

- **tsgo 7.0.2**'s `tsc.exe` is 24,520,544 bytes, 7,669,581 under zstd -19, and checked a one-file project in 14 to 26ms. npm lists no WebAssembly build of it.
- **oxc 0.146.0**'s parser, transformer, and code generator added 2.2 MB to a release build, and **swc**'s type stripping, swc_ecma_transforms_typescript 56.0.0, 6.2 MB. Neither type-checks.
- **Monaco 0.57.0**, VS Code's editor, ships TypeScript 5.9's compiler as `typescriptServices.js`, 9,075,748 bytes.

So we chose `typescript.js` in QuickJS-ng ([why does the builder run TypeScript 6.0.3 inside QuickJS-ng?](../decisions/why-does-the-builder-run-typescript-6-inside-quickjs-ng.md)).

## In the builder, 2026-10-24

Stage 10 built the builder. It built a made-up profile of 300 write functions, 221 KB as a bundle, in 1,714 to 1,782ms over four runs, by the log of 2026-10-24. That's against a budget of 2s, and includes the process's start and the compiler's load, which took 280ms. It stayed inside the 128 MB the builder holds QuickJS-ng to, on an 8 MB stack. That day the PC ran no game, and a torrent client used about 1.5% of a core. The results are in `experiments/areas/profiles/results/2026-10-24-stage-10-whole-bench.txt`.

The file keeps three of those builds' lines, and they don't quite match the log's range: 1,835ms in the whole bench's run, 1,719ms in a rerun of the scenarios that restart a core, and 1,714ms after the code review's fixes. All three are under 2s.

- **TypeScript's type check took 642ms** of it, as p02's 300 functions did.
- **Compiling each script in a call of its own cost 1.2s more**, since each call parses TypeScript afresh. So the builder compiles every script in one call (`compile` in `driver.js`).

## In the builder, 2026-11-21

On stage 22b's bench, the same profile built in 1,718ms, with no change to the builder. A run earlier that day took 2,016ms, 16ms past the budget, while other work held the PC. The results, in `experiments/areas/profiles/results/2026-11-21-stage-22b-bench.txt`, are the 1,718ms run's.

## What hasn't been measured

- A build since 2026-12-05, when the builder began keeping each check's and compile's result by its text. That made a build after an edit run TypeScript only on what changed.
- A real profile's build. The Baron 58P's profile had 18 write functions on 2026-11-26, against the made-up one's 300.
- The 1,782ms run's own output, which the stage 10 results file doesn't hold.

## Where to check

`node tools/bench.ts profiles` builds the made-up profile and prints the build's time against the 2s, in a line starting `budget: the builder checked and built`.
