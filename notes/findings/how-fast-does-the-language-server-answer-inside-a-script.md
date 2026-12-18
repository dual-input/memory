---
title: How fast does the language server answer inside a script?
about: [profile-extension/language-server]
date: 2026-11-22
evidence: measured
seen_on: [our development machine, 2026-11-21 and 2026-11-22, release builds of p04's host and of the profile builder]
code: [experiments/areas/profiles/p04-language-service.mjs, experiments/areas/profiles/p05-language-server.mjs]
---

Within about 70ms at p95 on the Baron 58P's profile, against a budget of 100ms. That's completion, signature help, and a hover inside a write function, the requests TypeScript answers in the profile extension's [language server](../../parts/profile-extension/language-server.md). TypeScript runs there in QuickJS-ng, a small JavaScript engine, more than ten times slower than in Node, but within the budget. Two probes measured it, on our development machine, an AMD Ryzen 7 7800X3D, with 30 runs of each request, each right after an edit.

## p04: TypeScript's language service alone, 2026-11-21

Probe p04, `experiments/areas/profiles/p04-language-service.mjs`, ran TypeScript 6.0.3's language service on the 58P's program file, the TypeScript the profile engine writes for its one variant: 303 lines, 18 write functions, and level 1's declarations of 143,541 bytes. It ran it in QuickJS-ng through rquickjs 0.14.0, and in Node 22.23.1. Its results are in `experiments/areas/profiles/results/p04-language-service-2026-11-21-23-01-35.txt`.

| Request | QuickJS-ng | Node |
| --- | --- | --- |
| Loading `typescript.js` | 243.1ms | 146.0ms |
| The first completion, which builds the program | 249.6ms | 114.0ms |
| Completion after `state.` | median 42.5ms, p95 57.8ms | median 3.0ms, p95 8.4ms |
| Signature help after `write(` | median 35.9ms, p95 55.6ms | median 2.6ms, p95 9.7ms |
| A hover on `write` | median 34.8ms, p95 61.0ms | median 2.4ms, p95 8.1ms |
| The file's diagnostics | median 61.1ms, p95 68.3ms | median 8.0ms, p95 13.1ms |
| Memory | 43 MB | 23 MB of V8's heap |

- **Both gave the same answers:** 183 completions after `state.`, 3 signatures for `write(`, and the same hover text.
- **The first completion failed in QuickJS-ng** with `Intl is not defined`, in TypeScript's `createIntlCollatorStringComparer`, which sorts completions with `Intl.Collator`. QuickJS-ng as rquickjs builds it has no `Intl`. The probe then gave it a stand-in that compares by code unit, and the run above used it. The server does the same ([how does the language server run TypeScript?](../how-it-works/how-does-the-language-server-run-typescript.md)).
- **The diagnostics grow with the file**, since they check all of it, while completion, signature help, and a hover read the code around the caret. That's inferred from p02's check of 300 write functions, which took 0.66s in QuickJS-ng ([can TypeScript's compiler run inside QuickJS-ng?](can-typescripts-compiler-run-inside-quickjs-ng.md)).

This settled where the language service runs ([why is the extension a thin client of a language server in Rust?](../decisions/why-is-the-profile-extension-a-thin-client-of-a-language-server-in-rust.md)).

## p05: the real server, 2026-11-22

Probe p05, `experiments/areas/profiles/p05-language-server.mjs`, drove the real `dualinput-profile-builder serve` over stdio, as VS Code does, on `profiles/aircraft/bksq-baronpro.yaml`, with the PC otherwise idle. Its results are in `experiments/areas/profiles/results/p05-language-server-2026-11-22-14-16-43.txt`.

| Request | p50 | p95 | Budget |
| --- | --- | --- | --- |
| Completion after `state.` | 53.1ms | 72.9ms | 100ms at p95 |
| Signature help in `write(` | 46.4ms | 64.4ms | 100ms at p95 |
| A hover on a key of `state` | 44.8ms | 65.6ms | 100ms at p95 |
| The engine's checks on a keystroke, from `didChange` to the diagnostics, stdio included | 1.9ms | 2.2ms | 20ms |

- **Its start.** The server answered `initialize` 535ms after its process started, against a budget of 1s. Its first completion in a script came 798ms after the start, and took 262.8ms itself, as TypeScript built its first program. An earlier run of the same probe gave 282ms and 539ms.
- **A runtime's load.** In a QuickJS-ng runtime of its own, TypeScript's language service took 253ms to load.
- **Details, all at once or one at a time.** A list of completions with no edit before it took 5.5ms, and one item's details 2.5ms. The details of all 183 of the 58P's keys at once took 410ms. So the server gives details only for the item the editor highlights.

## The same day's other checks

- The bench scenarios that load the 58P's bundle passed 36 of 36: `node tools/bench.ts state-sync clients-panels profiles test-sessions`, results at `experiments/areas/profiles/results/2026-11-22-stage-22d-bench.txt`. Stage 22d, which built the extension, had changed that bundle's bytes by putting `seats` last.
- The formatter changed the 58P's profile only by moving `seats` last and refilling six paragraphs of comment to 100 columns. Its bundle's hash was the same before and after, since a bundle holds no comments ([why does every profile have one layout?](../decisions/why-does-every-profile-have-one-layout.md)).

## What's not measured

- **Two runtimes side by side.** The server loads its two runtimes at once, one on each of two threads. p05's start of 535ms is one run of the whole server, and p04 measured one runtime's memory. Neither measured what the two cost together, in time or in memory.
- **Anything since 2026-11-22.** The server has gained the sim's features, the Testing panel, and more checks since. A slower PC, or a bigger profile with more write functions, would change these numbers, and the diagnostics most.
