---
title: Why does a variant name a folder or a preset?
about: [profiles/variants, sim/packages]
date: 2026-10-12
rests_on: [can-an-aircrafts-version-be-read]
code: [src/engines/profile-engine/src/variants.rs, src/engines/sim-awareness/src/lib.rs, src/platform/session/src/lib.rs, src/platform/session/src/matching.rs]
---

Because that's how the sim tells one aircraft from another, and a folder alone can't. A [variant](../../parts/profiles/variants.md) is a name a profile gives some versions of its aircraft. Many aircraft keep their versions as presets inside one folder (see [packages](../../parts/sim/packages.md)): the Fenix's A319, A320, and A321 are all presets of `FNX_32X`, and the iniBuilds A350's -900 and -1000 are presets of `A350`. Their cockpits differ, and both pilots must fly the same one. So a variant names a folder, which covers every preset in it, or presets inside one, each by its path below `SimObjects\Airplanes\`, as `A350/presets/inibuilds/A350-900_Default_Cabin`. We read the Fenix's and the A350's presets in each preset's `config\aircraft.cfg`, in `fnx-aircraft-320` 2.4.0.4720 and `inibuilds-aircraft-a350` 1.2.6.

We decided this on 2026-10-12, with the rest of the profile format, in [why is a profile YAML with JavaScript in it?](why-is-a-profile-yaml-with-javascript-in-it.md).

## What it was chosen over

**A folder alone, as FS Copilot keeps it.** FS Copilot, an earlier shared-cockpit program, keeps only the path's first part after `SimObjects\Airplanes\`. That can't tell the Fenix's A320 from its A321. The path the sim reports names the preset too: the PA-24's read `pa24-250\presets\a2a\pa24-250\config\aircraft.CFG` on 2026-08-18, and each of the L-1011's four presets gave a path of its own on 2026-10-21. Its title, `A:TITLE`, also differs per preset, and the core logs it beside the path, but a profile names the path either way.

[Which variants does an aircraft carry?](../how-it-works/which-variants-does-an-aircraft-carry.md) says how the core matches a path, and [why can an aircraft carry several variants?](why-can-an-aircraft-carry-several-variants.md) why a path may also be a pattern.

## Two pilots fly the same folder and preset

A pilot is in the flight only when their aircraft's path, folder and preset, is the session's, compared ignoring case (`in_flight` in `src/platform/session/src/lib.rs`). Another aircraft, a different variant of the same one included, keeps them out. A different version of the aircraft or a different livery doesn't: the match check before the flight shows those as differences, and none of its differences stops the flight.

## Why a profile names no package

The core finds the package that holds the aircraft's folder from the same path, for the aircraft's version and for the match check, so the profile doesn't need to say. And a package wouldn't pick an aircraft: one package can hold several. `bksq-aircraft-baronpro` 0.1.1 holds all three of Black Square's Barons, read in its `layout.json`.

## Why a profile names no aircraft version

A list of the versions a profile was written for would warn a crew flying another. But authors would leave the list empty, or let it go stale, too often for its warning to mean anything. What matters to a crew is that both pilots fly the same version, and the match check compares that directly: the sim service reads each copy's version from its package's `manifest.json`, and two installed copies with different versions show as an error. A streamed copy keeps no version on disk, so against an installed one it shows as a warning, as [can an aircraft's version be read?](../findings/can-an-aircrafts-version-be-read.md) found.
