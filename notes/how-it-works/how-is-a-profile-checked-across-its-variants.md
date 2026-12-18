---
title: How is a profile checked across its variants?
about: [profiles/variants]
date: 2026-12-05
code: [src/engines/profile-engine/src/variants.rs, src/engines/profile-engine/src/program.rs, src/engines/profile-engine/src/check.rs, src/engines/profile-build/src/lib.rs, src/engines/profile-build/src/driver.js, src/engines/profile-build/tests/family]
---

The checker works out a few aircraft that stand for every set of variants one aircraft can carry, and checks the profile on each. A [variant](../../parts/profiles/variants.md) is a name a profile gives some versions of its aircraft, and an aircraft carries every variant that covers it, so what loads turns on the whole set. An `aerial_advertising` write function that reads an entry imported for `[basic, -ifd]` works on the Classic's aerial advertising preset and breaks on the IFD's, which lacks that entry. TypeScript checks each write function once for each way what it reads differs across those sets, so most functions get one check, and a save checks only what changed since the last one.

Four checks use these aircraft: `watch-twice`, `variant-none`, `location-tie`, and TypeScript's check of the write functions. The first three need no TypeScript and run on every set each time.

## The aircraft the checks walk

`witnesses` in `variants.rs` takes:

- **An aircraft at each folder** a variant names.
- **For presets and patterns, an aircraft wherever a set of them meets.** It groups them by folder and by their count of parts, since only those can cover one aircraft together. It grows each set one path at a time, and only by a path that meets each path already in it, so it tries only sets that can meet.

Where two paths meet is a path both cover, with a `*` kept wherever both leave the text free. `c172sp_ifd_*` and `c172sp_*_aerialad` meet in the one preset `c172sp_ifd_aerialad` and in `c172sp_ifd_*_aerialad`. `*a*` and `*b*` meet two ways, in `*a*b*` and `*b*a*`, and `*_skis` and `*_floats` don't meet. A `*` kept as text matches only another pattern's `*`, never a letter a path names, so the aircraft carries what every aircraft where those paths meet does, and no more. Of several ways one set meets, the walk keeps one for each different group of other paths that covers it too, since those decide which variants it carries. A further path could meet a way the walk dropped and not the one it kept, and the walk would miss that set. We found no such path, since an exact preset is an aircraft the walk takes on its own, and a pattern's `*`s take any text.

Then it keeps one aircraft for each set of variants, told apart by how each variant covers it, since which `location` point an aircraft takes turns on that. On the C172's variants in the unit tests of `variants.rs`, where `skis` is the G1000's one skis preset, the sets are `basic`, `g1000`, `basic + ifd`, `aerial_advertising + basic`, `aerial_advertising + basic + ifd`, `aerial_advertising + g1000`, and `g1000 + skis`. Three patterns that each two of meet, and all three only together, give an aircraft that carries all three.

## The bound

The walk stops at 1,000 aircraft, `MOST_AIRCRAFT`, counting each path and each meeting it took, since the editor runs these checks every time typing pauses. A profile that needs more fails with `variant-overlap` at `aircraft.variants`: "These paths can cover one aircraft together in more than 1000 ways, more than the checks across variants walk, so narrow the patterns that can match anywhere in a part, as `*_cfm` in place of `*_cfm*`".

The C172 takes 11 aircraft, and a made-up family of 25 overlapping paths in one folder, `src/engines/profile-build/tests/family/`, takes 390. Ten patterns that can each match anywhere in a part, as `*_cfm*` can, all match one aircraft together, so the walk would need an aircraft for each of their 1,023 sets.

## How TypeScript's check is shared

`program` in `program.rs` builds the files TypeScript checks. For each write function:

1. It takes the sets of variants the function's entry applies on.
2. It reads the function's text for `state.<key>`, and `state?.<key>`, the entries it reads.
3. For each set, it finds which of those entries the set loads. Sets that give the same group share one check file, `script-<n>-<k>.ts`, which declares only those keys of `state`.

Where the function names `state` any other way, as `state[key]` or `{ ...state }`, or reads an entry that a set lacks, its file declares that set's whole `state`, since TypeScript's error then prints `state`'s type and suggests a key it holds. A `state` in a comment or a string counts as a read, which costs a check and misses no read. A read the scan missed would still fail, since the file declares only the keys it found.

An error names every set its file stands for, as `(on aerial_advertising + g1000, ifd + aerial_advertising + basic)`, when the profile has more than one set. A module checked on its own has no variants, and its one file declares every entry.

The profile extension's language service, for completion and hovers, gets other files: one for each set, in the walk's order, that is the first some function runs on, named by its IDs, as `ifd+basic.ts`, and declaring that set's whole `state`, each key with its entry's name. Each function sits in the file of its first set.

## What's kept between checks

A `Compiler` in `src/engines/profile-build/src/lib.rs` keeps two things:

- **Each check file's diagnostics**, keyed by the file's text, a hash of the level's declarations, and whether the file holds an event's function, in which `expect()` is refused.
- **Each function's compiled output**, keyed by its text.

Past 10,000 texts, each keeps only what the compiler's last call was handed, so a long editing session doesn't grow it. The profile extension's server, `serve`, holds one compiler for its checks and its builds, so a save that follows the check that ran when typing paused finds every function already checked. `driver.js` keeps the level's declarations parsed and bound, which TypeScript reuses in every program after, since parsing them took 0.33s of each check.

CI keeps results only within its run, where one compiler builds every profile. A cache kept on disk between runs would have to know the builder's and TypeScript's versions to stay true, and CI's run is where a profile gets a check with nothing kept. A cold build of the C172 takes under 2s.

While a save builds, the status island in the profile extension shows "Building", then "Loading", and the bundle's short hash only once the save settles.

## What it measured

On 2026-12-05, before this, the walk took an aircraft at each variant's path and one where each two paths in a folder met, and TypeScript checked every write function once in a file for each set. The C172's profile then had 11 sets, so its program held 11 files of 11,093 lines, and TypeScript took 2.96s on it once loaded. That walk also missed what only three overlapping variants show, and what holds where two patterns meet the other way.

| Built from the command line, or saved in `serve` | Before | After |
| --- | --- | --- |
| The C172's profile, 187 functions and 11 sets, built with `dualinput-profile-builder build` | 3.38s to 3.45s | 1.74s to 2.11s, and 2.85s on the new builder's first run |
| The Baron's, 3 variants with no overlap | 0.88s to 0.91s | 0.87s to 0.96s |
| The made-up family: 25 overlapping paths, 116 functions, 334 sets | Fails after 4.3s and 4.8s with `Exception generated by quickjs: Null` | 1.67s to 1.80s |
| The C172 saved in `serve`, the first save after it starts | 3.66s, every save | 1.38s to 1.50s |
| The C172 saved after the check that runs when typing pauses | 3.66s | 50ms to 52ms |
| The C172 saved with no check between the edit and the save | 3.66s | 125ms to 130ms |

Each was measured on our development machine, at least three runs each but the old builder on the family, which ran twice, with MSFS 2024 running and holding the CPU at about 50%. The command-line builds ran the old and new builders one after the other on the same files, and each pair wrote the same bytes. A save's times are the builder's `build` call that `serve`'s worker makes, once TypeScript has loaded, on a copy of the C172's files with one function edited. The old builder's 3.66s is the same call on that day's earlier C172 profile, of 186 functions.

The old builder's failure on the family is likely the builder's 128 MB memory budget, past which QuickJS-ng throws (`MEMORY` in `lib.rs`). That's unverified, but a check by every set, 334 files of about 100 functions each, fails the same way in the new builder. On the family, the kept aircraft give the same 334 sets as every meeting does, in 21ms against 2.0s. The engine's checks, the walk among them, take 5.5ms on the C172 and 25ms on the family.

## Tests

`checks.rs` in `src/engines/profile-build/tests/` checks the C172's and the Baron's profiles, and functions that read an entry some sets lack, both by what each function reads and by each set (`Layout::Sets` in `program.rs`), and expects the same report. It also covers a module imported for `[t1, -cabin]` and `[t1, -engine]` whose entry only the three variants together lack, the family with each function checked once, and a compiler that checks one file after one function's edit and nothing after an edit to an entry no function reads. The unit tests in `variants.rs` cover every way two patterns meet, three patterns that meet only together, and a walk past its bound.
