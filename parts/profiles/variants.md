---
name: Variants
also: [variant ID, aircraft.variants, variants list, "-<id>", layer, preset, pattern, folder, carried variants, location map, variant-path, variant-none, variant-unknown, variant-overlap, location-tie, checks across variants]
date: 2026-12-18
code: [src/engines/profile-engine/src/variants.rs]
---

A variant is a name a profile gives to some of the versions of its aircraft, such as `g1000` for the C172s with the G1000's screens, so that one profile covers every version and each entry can say which versions have its control. An aircraft carries every variant that covers it, and an entry tagged with a variant loads only where that variant is carried.

## What a variant names

A profile lists its variants under `aircraft.variants`, each a short ID with one path or a list of them. A path names a place below the sim's `SimObjects\Airplanes\`, written with `/`, in one of three ways:

- **A folder**, as `asobo_c172sp`, which covers every preset in it. An aircraft built the MSFS 2020 way has no presets, so its variants name folders only.
- **A preset**, one version inside a folder, as `asobo_c172sp/presets/workingtitle/c172sp_ifd_passengers`, which covers that version alone.
- **A pattern**, a preset's path with a `*` after its folder, as `asobo_c172sp/presets/workingtitle/c172sp_ifd_*`, which covers each preset it matches. A `*` stands for any text within one part of the path and never crosses a `/`.

[Packages](../sim/packages.md) says what folders and presets are, and [which versions the C172 comes in](../../notes/findings/which-versions-does-the-c172-come-in.md) shows why one aircraft needs all three. Before a preset loads, the sim lists an aircraft's versions only by name and never gives a preset's path, as [can the sim list an aircraft's versions before one loads?](../../notes/findings/can-the-sim-list-an-aircrafts-versions-before-one-loads.md) found, so an author adds each preset that needs a variant of its own by loading it.

## Where a `variants` list goes

A `variants` list, as `[basic, -ifd]`, says where something loads. It goes on state and event entries, imports, displays, seats, and checklist items. A `-` in front of an ID leaves that variant out. A `location` map gives a control's point per variant, keyed by the same IDs. A module holds no list of its own: the import that brings it does.

## The notes

- [Which variants does an aircraft carry?](../../notes/how-it-works/which-variants-does-an-aircraft-carry.md) How the core matches an aircraft to a profile, where a list applies, and which `location` point wins.
- [How is a profile checked across its variants?](../../notes/how-it-works/how-is-a-profile-checked-across-its-variants.md) The aircraft the checks walk, and how TypeScript's check is shared between them.
- [Why can an aircraft carry several variants?](../../notes/decisions/why-can-an-aircraft-carry-several-variants.md) So variants can be layers, such as an avionics suite and a pair of skis.
- [Why does a variant name a folder or a preset?](../../notes/decisions/why-does-a-variant-name-a-folder-or-a-preset.md) And why a profile names no package and no version.

The docs teach variants to authors, in [Variants](https://docs.dualinput.app/profile-authors/variants).
