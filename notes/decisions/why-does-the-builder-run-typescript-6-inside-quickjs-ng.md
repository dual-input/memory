---
title: Why does the builder run TypeScript 6.0.3 inside QuickJS-ng?
about: [profiles/bundles]
date: 2026-10-16
rests_on: [can-typescripts-compiler-run-inside-quickjs-ng]
code: [src/engines/profile-build/src/lib.rs, package.json]
---

Because it's a real type check, run in the builder's own process, with nothing else for an author to install. The profile builder checks a profile's scripts and compiles them to JavaScript before they go into a [bundle](../how-it-works/what-does-a-bundle-hold.md). It does that with TypeScript 6.0.3's own compiler, `typescript.js`, running unmodified inside QuickJS-ng, a small JavaScript engine, which the builder embeds through the Rust crate rquickjs. It gave the same errors and output as under Node, byte for byte ([can TypeScript's compiler run inside QuickJS-ng?](../findings/can-typescripts-compiler-run-inside-quickjs-ng.md)). We decided this on 2026-10-16.

The type check is what stops a mistake such as a write function reading an entry its variant doesn't have. Every such mistake has to fail the build, as [why does any mistake fail a profile's load?](why-does-any-mistake-fail-a-profiles-load.md) explains.

## Pinned

The builder takes TypeScript 6.0.3 exactly. The root's `package.json` names it under an alias of its own, `typescript-6`, beside the TypeScript our own code is checked with, so the lockfile pins its bytes. `profile-build` embeds `typescript.js` from `node_modules/typescript-6` as it compiles, so building it takes `npm ci` first. The alias was settled on 2026-10-24.

Pinned, its output stays put: the same files give the same bundle, byte for byte. As of Microsoft's post of 2025-12-02, its patches are to be "infrequent, and only issued when absolutely necessary". Checking small scripts against our declarations needs nothing TypeScript adds after it.

## What it was chosen over

- **tsgo 7.0.2**, TypeScript's new compiler, written in Go. Its program is 24.5 MB, or 7.7 MB under zstd, against `typescript.js`'s 9.1 MB, or 1.2 MB under zstd. And TypeScript 7.0 "does not yet expose a stable programmatic API", with 7.1 expected to bring a new, different one. So a builder on it would drive its command line and read what it prints.
- **oxc and swc**, Rust crates that strip a script's types without checking them. They would add 2.2 MB and 6.2 MB to a build, and check nothing, so a script that reads an entry its variant lacks would load.
- **Node**, running TypeScript as it usually runs. That's a second program for every author to install, and for the builder to drive.

## Moving to TypeScript 7 later

Nothing in a bundle or a released core names the compiler. What a released core relies on is a level's declarations and the one target, ES2020 ([what is a level of the profile format?](../how-it-works/what-is-a-level-of-the-profile-format.md)). So moving the builder to TypeScript 7 changes the builder alone. CI then publishes again each bundle whose bytes change, and each pilot downloads each of those once.
