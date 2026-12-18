---
title: Why doesn't the core build bundles?
about: [profiles/bundles]
date: 2026-10-16
rests_on: [can-typescripts-compiler-run-inside-quickjs-ng]
---

So that no pilot carries a compiler they'd never use. Building a [bundle](../how-it-works/what-does-a-bundle-hold.md), the one file a pilot's PC loads, means type-checking and compiling the profile's scripts, and that takes TypeScript. Only the few pilots who author profiles ever need that.

So the core, Dual Input's program on each pilot's PC, only reads bundles. It gets them from two places:

- **A published bundle** comes from the profiles' site, profiles.dualinput.app ([how does a core get the published profiles?](../how-it-works/how-does-a-core-get-the-published-profiles.md)).
- **An author's own bundle** comes from the local folder. A builder of its own writes it there: the profile extension on each save, or `dualinput-profile-builder` ([what is the local folder?](../how-it-works/what-is-the-local-folder.md)).

Either way, the bundle was built by the same [builder](../how-it-works/how-does-the-builder-build-a-bundle.md), which checked it. So the core runs no type check, and an author reads a profile's errors in their editor or in CI, never in Dual Input. We decided this on 2026-10-16.

## Why

- **A compiler in the core would ship to every pilot for the few who author.** TypeScript's `typescript.js` is 9.1 MB ([can TypeScript's compiler run inside QuickJS-ng?](../findings/can-typescripts-compiler-run-inside-quickjs-ng.md)).
- **The authoring tool carries a builder anyway**, for its errors and completions as an author types. Today that's the [profile extension](../../parts/profile-extension.md), with the builder inside it. In 2026-10, it was going to be an IDE of our own. Since 2026-11, the extension stands in for that IDE's editor, and the rest of the IDE is out of v1.
- **A crew member testing with an author takes the author's one bundle**, rather than the author's files and a compiler to build them. In a test session, the author's core sends it to everyone else ([how does a test session reload the profile?](../how-it-works/how-does-a-test-session-reload-the-profile.md)). A bundle built once can't come out differently on two PCs.

## What it was chosen over

**The core building an author's bundle from their files.** Decision 021, made from 2026-10-08 to 2026-10-12, first planned that: CI would build the published bundles, and for testing, the core would build the same bundle from an author's local folder. It left open which compiler the core would embed. Decision 065 changed that part of 021 on 2026-10-16. The rest of 021 stands: profiles reach pilots apart from Dual Input's releases, and a session pins one bundle by its hash.

What this commits us to:

- CI, the builder program, and the profile extension build with one engine, so a bundle comes out the same from each.
- A bundle in the local folder wins over a published one for the aircraft it covers. One that changes during a session goes to the crew as a test session.
- The core shows nothing about a profile's errors. A local bundle that fails to read is skipped, and logged.
