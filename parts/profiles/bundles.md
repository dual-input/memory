---
name: Bundles
also: [profile builder, dualinput-profile-builder, profile-build, build, compiled script, typescript.js, TypeScript 6.0.3, hash, SHA-256]
date: 2026-12-18
code: [src/engines/profile-build, src/engines/profile-engine/src/bundle.rs]
---

A bundle is a profile ready to fly: the profile with every module it imports merged in and every script compiled, in one file named by the hash of its bytes. Pilots' PCs only ever load bundles, and the profile builder is the one program that makes them.

The builder is `dualinput-profile-builder`, built from `tools/profile-builder` on the engine in `src/engines/profile-build`. The profiles' CI runs it to publish, and the profile extension runs it as its language server, so a bundle comes out the same wherever it's built.

## The notes

- [What does a bundle hold?](../../notes/how-it-works/what-does-a-bundle-hold.md) Its layout, and the hash it's named by.
- [How does the builder build a bundle?](../../notes/how-it-works/how-does-the-builder-build-a-bundle.md) The steps from an author's files to a bundle, and the level it gets.
- [Why doesn't the core build bundles?](../../notes/decisions/why-doesnt-the-core-build-bundles.md) So no pilot carries a compiler.
- [Why does the builder run TypeScript 6.0.3 inside QuickJS-ng?](../../notes/decisions/why-does-the-builder-run-typescript-6-inside-quickjs-ng.md) A real type check, in process, with nothing else to install.
- [Can TypeScript's own compiler run inside QuickJS-ng?](../../notes/findings/can-typescripts-compiler-run-inside-quickjs-ng.md) What it measured.

A bundle reaches pilots by [publishing](publishing.md), or from an author's own PC through the [profile loader](loader.md)'s local folder.
