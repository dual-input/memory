---
title: Why does a profile's script get no clock or random numbers?
about: [profiles/sandbox]
date: 2026-10-24
rests_on: []
code: [src/engines/sandbox/src/lib.rs, src/engines/sync-engine/src/script.rs]
---

So that a replay of a recorded flight runs every script exactly as the flight did. The core records every input it takes, and a replay runs a recording through the same build, to find a bug after a flight, and fails if anything comes out differently ([how is sync tested?](../how-it-works/how-is-sync-tested.md)). A profile's scripts, such as its [write functions](../how-it-works/how-does-a-write-function-run.md), run in the [sandbox](../../parts/profiles/sandbox.md), a QuickJS-ng engine inside the core. Anything a script could read that a replay doesn't repeat, the time, a random number, or how the computer happens to be running, would let the two part with no bug to find. So the sandbox leaves each of those out. A script that has to wait asks Dual Input for it with `wait()`, which counts frames of the sim or milliseconds outside the script.

We decided this on 2026-10-17, and the `Promise` intrinsic on 2026-10-24.

## What's left out, and why

- **`Date` and `performance`** aren't in the context at all, since they read the clock.
- **`Math.random`** is deleted after the context is made, since QuickJS-ng seeds it from the wall clock when it makes a context.
- **The stack's top is pinned** where each call enters JavaScript, at the sandbox's one entry into it (`Sandbox::call`). QuickJS-ng otherwise sets its stack's limit from where the runtime was made, so how deep a recursion got before its `RangeError` would turn on how deep in the core's own stack the call came from, which a replay doesn't repeat. With the pin, a recursion stops at the same depth however deep the call is ([what limits does the sandbox hold a script to?](../how-it-works/what-limits-does-the-sandbox-hold-a-script-to.md) has the 1 MB below it).
- **No `WeakRef` or `FinalizationRegistry`,** whose callbacks run when the garbage collector gets to them.
- **`queueMicrotask` and the promise globals, `Promise` and `AsyncDisposableStack`,** are deleted. A write function returns before the core's loop takes its next input, so nothing runs the jobs they'd queue.

Outside the script, the sync engine hands values into JavaScript from a `Vec` or a `BTreeMap`, never a `HashMap`. rquickjs, the library that embeds QuickJS-ng, builds an object in the order of the map it's given, and a `HashMap`'s order is randomly seeded, so the same values could reach a script in another order in a replay.

A script that names any of these fails its type check before it reaches a pilot ([what JavaScript does a write function get?](../how-it-works/what-javascript-does-a-write-function-get.md)). One that reaches them anyway, as through `eval`, fails its write: `Math.random()` throws a `TypeError`, and `queueMicrotask` a `ReferenceError`.

## Why the `Promise` intrinsic stays

The sandbox makes its context from QuickJS-ng's base objects and three of rquickjs's intrinsics, its optional parts: `Eval`, which compiling the write functions needs, `RegExp`, and `Promise`. `Promise` is taken only so its globals can be deleted. Without it, an async function, or a call to `Array.fromAsync`, left an object behind that made QuickJS-ng abort the whole core when the sandbox was dropped, as when a profile unloads. With it taken and its globals deleted, a script sees the same globals as without it, and an async function a script builds from a string runs to its first `await` and never resumes. The test is `an_async_function_runs_to_its_first_await_and_the_sandbox_drops` in `src/engines/sandbox/tests/sandbox.rs`.

## QuickJS-ng's hash seed changes nothing

QuickJS-ng takes its hash seed from the wall clock too, but uses it only to pick a bucket in a `Map` or a `Set`, while every way to go through one walks the order its items went in. So a script sees nothing of it, and with no `Map` or `Set` in the context, nothing reads it anyway.

## How we know

These come from reading QuickJS-ng's source in rquickjs-sys 0.14.0 and rquickjs-core 0.14.0. The stack's pin and the `Promise` intrinsic were also measured, on our development PC on 2026-10-24: a recursion stopped at the same depth from two depths of the stack, in `a_recursion_stops_at_the_same_depth_from_two_depths_of_the_rust_stack`, and without the `Promise` intrinsic, dropping the runtime after an async function or `Array.fromAsync` ended the process on QuickJS-ng's assertion `list_empty(&rt->gc_obj_list)`, while with it the runtime dropped cleanly.

## History

- 2026-10-24: The context was made from `Eval` and `RegExp` alone, with no `Promise` intrinsic. Building the sandbox found that an async function or `Array.fromAsync` then made QuickJS-ng abort the core when the sandbox was dropped.
