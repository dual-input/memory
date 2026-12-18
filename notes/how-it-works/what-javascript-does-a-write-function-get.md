---
title: What JavaScript does a write function get?
about: [profiles/sandbox]
date: 2026-10-24
code: [src/engines/sandbox/src/lib.rs, src/engines/profile-engine/javascript, src/engines/profile-engine/src/levels.rs, tools/javascript-types.ts]
---

Plain JavaScript, without anything that reaches a clock, randomness, or work left for later: no `Date`, no `Math.random`, and no promises. A profile's scripts, such as its [write functions](how-does-a-write-function-run.md), run in the [sandbox](../../parts/profiles/sandbox.md), a QuickJS-ng engine inside Dual Input's core, and they find there only the language's own objects and the calls Dual Input adds. Those calls, the names, `write()` and its chain, `wait()`, `expect()`, and `state`, are in [how does a write function run?](how-does-a-write-function-run.md) and [what can a profile name?](what-can-a-profile-name.md). This note is about the rest.

## What the sandbox's context holds

The sandbox makes its context, the global world a script runs in, from QuickJS-ng's base objects and three of rquickjs's intrinsics, the optional parts the Rust library that embeds QuickJS-ng can add: `Eval`, which compiling the write functions needs, `RegExp`, and `Promise`. Then it deletes four globals: `Math.random`, `Promise`, `AsyncDisposableStack`, and `queueMicrotask`.

`Promise` is taken only to be deleted. Without it, an async function, or a call to `Array.fromAsync`, left an object behind that made QuickJS-ng abort the whole core when the sandbox was dropped, as when a profile unloads. With it taken and its two globals deleted, a script sees the same globals as without it, and an async function a script builds from a string runs to its first `await` and never resumes, since nothing runs the jobs it queues.

[Why does a profile's script get no clock or random numbers?](../decisions/why-does-a-profiles-script-get-no-clock-or-random-numbers.md) has why each of these is missing.

## What that leaves

- **The globals:** `Object`, `Function`, `Array`, `String`, `Number`, `Boolean`, `Symbol`, `BigInt`, `Math` (but for `random`), `Reflect`, `RegExp`, `Iterator`, `DisposableStack`, `Error` and its kinds, `globalThis`, `eval`, and the global functions such as `parseInt`, `isNaN`, and `encodeURIComponent`.
- **Members past ES2020,** the edition of JavaScript every script is compiled to: `Object.groupBy`, `Array.prototype.toSorted`, `String.prototype.isWellFormed`, the iterator helpers, and `Math.sumPrecise`.
- **The syntax:** regex literals, generators, `for of`, and spread all ran.

## What's missing

`JSON`, `Map`, `Set`, `WeakMap`, `Date`, `performance`, `Proxy`, the typed arrays such as `Uint8Array`, `WeakRef`, and promises, so no `async` function either.

## The type check names exactly that

A script never reaches a pilot's PC with a name the sandbox lacks. The profile builder type-checks every script against its level's declarations with TypeScript's `noLib`, so those declarations are the scripts' whole world ([what is a level of the profile format?](what-is-a-level-of-the-profile-format.md)). Level 1's open with the JavaScript the sandbox runs, which `tools/javascript-types.ts` makes from two things:

- **TypeScript 6.0.3's own library files,** the ones for the language, leaving out those for browsers and other hosts.
- **`src/engines/profile-engine/javascript/sandbox.json`,** the list of every global the context defines and each one's members, as the probe found them.

It keeps each global and member the list names, as TypeScript declares it, and drops every one the list lacks, and every member or type that names a missing global, as `Array.fromAsync` names `Promise`. The result is `javascript.d.ts` beside the list, 3,174 lines when it was first made. So a write function that calls `Date.now()` or `JSON.stringify` fails its type check in the author's editor and in the profiles' checks, rather than failing its write in a cockpit.

A member the sandbox has but TypeScript 6.0.3 doesn't declare, such as `Math.sumPrecise`, goes the other way: it would run, but the type check refuses it.

The builder then compiles every script to ES2020, so a newer TypeScript or a new level never changes the syntax a released core has to parse ([how does the builder build a bundle?](how-does-the-builder-build-a-bundle.md)).

## How we know

Probe p03, on 2026-10-24, made a context as the sandbox's design did then, with `Eval` and `RegExp`, through rquickjs 0.14.0, deleted `Math.random` and `queueMicrotask`, and listed every global with its own properties and its prototype's (`experiments/areas/profiles/p03-sandbox-globals.mjs`, results in `experiments/areas/profiles/results/p03-sandbox-globals-2026-10-24-11-03-31.txt`). That list is `sandbox.json`.

The sandbox's own test, `the_context_defines_exactly_what_sandbox_json_lists` in `src/engines/sandbox/tests/sandbox.rs`, walks the real context the same way and fails on any difference either way. A global the context lacks would pass a script's type check and fail its write, and one the list lacks would be refused though the sandbox runs it. So an update to QuickJS-ng or rquickjs that changes the context fails that test, and the fix is to bring the list to the context and run `node tools/javascript-types.ts` again.
