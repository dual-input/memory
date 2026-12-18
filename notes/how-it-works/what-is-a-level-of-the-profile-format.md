---
title: What is a level of the profile format?
about: [profiles/publishing]
date: 2026-12-18
code: [src/engines/profile-engine/src/levels.rs, src/engines/profile-engine/src/lib.rs, src/engines/profile-engine/levels, src/engines/profile-build/src/lib.rs, tools/lib/levels.ts, tools/levels.test.ts]
---

A level is a whole number for what the profile format holds: its blocks, its fields, its name calls such as `L()`, and the methods on a write's chain such as `.repeat()`. It goes up by 1 whenever a release of Dual Input adds to the format. Each release reads its own level and every one below it, so it knows which published profiles it can run. Every release so far is at level 1.

A release's level is `LEVEL` in `src/engines/profile-engine/src/lib.rs`, and the profiles' CI reads that line at each release's tag, so its path and form stay as they are.

## No author writes one

The builder works out each bundle's level as it builds (`build` in `src/engines/profile-build/src/lib.rs`):

1. It checks the profile and its modules against each level from 1 up to its own `LEVEL`. A field from a later level fails there as `above-level`, and one no level knows as `unknown-block` or `unknown-field` ([what fails a profile's load](what-fails-a-profiles-load.md)).
2. It type-checks the scripts against the declarations of each level that passed, lowest first.
3. The lowest level that passes both is the bundle's.

The level isn't in the bundle's bytes. The index carries it beside the bundle's hash ([what the profiles' index lists](what-does-the-profiles-index-list.md)), and a core takes, for each profile, the newest bundle at or below its own level.

`publish` writes only bundles at a level some release reads, up to `--released`. A level that's still only on Dual Input's `main` can change before it ships, and a bundle published at it would be kept for good under rules its release may not hold. The profiles' CI builds with the newest release's own builder and passes that release's `LEVEL`, so it never makes a bundle above a released level ([how a profile is published](how-is-a-profile-published.md)).

## Each level's files

Each level has three files in `src/engines/profile-engine/levels/<n>/`:

- `profile.json`, the JSON Schema for a profile, a file in `aircraft/`;
- `module.json`, the one for a module, which leaves out what only a profile holds;
- `declarations.d.ts`, everything a profile's scripts can name. TypeScript checks scripts with no library of its own, so this is their whole world: the JavaScript the sandbox runs, then the name calls, `write()`, the chain, `wait()`, and `expect()`.

The engine generates them from its tables of blocks and fields (`levels.rs`), and `dualinput-profile-builder levels` writes them. They're committed. `node tools/check.ts` writes them again and fails on any difference, so they always match the engine.

A released level never changes once it's frozen: Dual Input's CI fails when a level's files differ from those at a release tag that holds that level (`tools/lib/levels.ts`). It only checks tags from 1.0.0 on (`holdsLevels`, tested in `tools/levels.test.ts`), since nobody flies a release before 1.0. Until then, every change to the format has joined level 1 in place, and a pre-1.0 core may refuse a bundle published after level 1 changed under it, until it updates. [When can a live profile use what a new release adds?](when-can-a-live-profile-use-what-a-new-release-adds.md) says what that means for each change so far.

From 1.0 on, levels only add. A release that adds a block or a field raises the level, and so does one that lets a profile do something the checker used to refuse, such as a field in a module that only a profile could hold before, since an older core would refuse that bundle too.

## An example

With made-up releases and hashes:

1. Dual Input 1.0 ships at level 1. On 2026-10-20 the 58P's profile is published using level 1 alone, so the index lists its bundle `a1b2…` at level 1.
2. Dual Input 1.1 ships at level 2, adding a new block. On 2026-11-05 the profile gains one. Level 1's schema refuses the unknown block and level 2's passes, so the index adds `c3d4…` at level 2.
3. Pilots on 1.1 take `c3d4…`. A pilot still on 1.0 takes `a1b2…`, the bundle from before the new block, which loads, and flies with other pilots on 1.0.

A fix published after the new block, while the profile still uses it, is at level 2, so it reaches only pilots on 1.1 or later. A pilot who doesn't update keeps the older bundle, bug included.

## Why levels

A loader as strict as ours refuses what it doesn't know, since any mistake fails a profile's load ([why](../decisions/why-does-any-mistake-fail-a-profiles-load.md)). FS Copilot shows what happens without levels: its fork's new `pointer:` key "bricks profile loading on older releases" (the FS Copilot fork's plan for pointer forwarding, item 6), because an unknown key emptied the whole profile. So a core has to know which bundles it can run.

We decided that a level the builder works out tells it, rather than a version each author writes, since it asks nothing of authors (decision 021). [Why does a profile carry no version?](../decisions/why-does-a-profile-carry-no-version.md) has the rest of that choice.
