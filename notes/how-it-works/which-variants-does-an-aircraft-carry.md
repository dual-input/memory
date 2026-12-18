---
title: Which variants does an aircraft carry?
about: [profiles/variants]
date: 2026-12-05
code: [src/engines/profile-engine/src/variants.rs, src/engines/profile-engine/src/index.rs, src/engines/profile-engine/src/format.rs, src/engines/profile-engine/src/features/avatars.rs, src/platform/profile-loader/src/lib.rs, src/engines/sim-awareness/src/lib.rs]
---

Every variant one of whose paths covers it, the most specific first. A [variant](../../parts/profiles/variants.md) is a name a profile gives some versions of its aircraft, and its paths name a folder, a preset, or a pattern. The C172's IFD aerial advertising preset, `asobo_c172sp/presets/workingtitle/c172sp_ifd_aerialad`, carries three in the engine's tests:

```yaml
aircraft:
  variants:
    basic: asobo_c172sp
    g1000: asobo_c172sp_g1000
    ifd: asobo_c172sp/presets/workingtitle/c172sp_ifd_*
    aerial_advertising:
      - asobo_c172sp/presets/*/c172sp_*_aerialad
      - asobo_c172sp_g1000/presets/*/c172sp_*_aerialad
```

It carries `ifd` and `aerial_advertising`, two patterns it matches, then `basic`, which names its folder.

## The aircraft's path

When an aircraft loads, the sim reports the path of its `aircraft.cfg`. The core keeps the part below `SimObjects\Airplanes\`, lowercased, with `/` between parts and without the final `config\aircraft.cfg`, so the PA-24 is `pa24-250/presets/a2a/pa24-250` (`aircraft` in `src/engines/sim-awareness/src/lib.rs`). One load once reported a relative, mixed-case path and then an absolute, lowercase one, so only that part, in one case, names one aircraft both times.

## How a path covers an aircraft

`covers_path` in `variants.rs` decides, ignoring case:

- **A folder**, a path with no `/`, covers every aircraft whose first part it names, so `asobo_c172sp` covers each of its presets and the folder itself.
- **A preset or a pattern** covers an aircraft whose path has as many parts, each matching. In a pattern, a `*` stands for any text, none included, within one part, and never crosses a `/`: `asobo_c172sp/presets/*` doesn't cover `asobo_c172sp/presets/workingtitle/x`. `*` is the only special character.

## Which profile the core takes

The index of published profiles lists, for each bundle, every path its variants name, so the core can match without opening one (`IndexBundle::covers` in `index.rs`). The core takes the first profile in the index, which is sorted by the profile's path, whose bundle at its own level has a path that covers the aircraft (`covering_profile` in `src/platform/profile-loader/src/lib.rs`). The profiles' CI refuses to publish two profiles whose paths can cover one aircraft, a pattern and a preset it matches included, so in practice only one can (`tools/profile-builder/src/publish.rs`). While an author tests local bundles, the core takes the newest one that covers the aircraft.

Once the bundle is read, the core works out the variants the aircraft carries (`Profile::carried` in `format.rs`). If it carries none, as when the bundle the session pinned is another aircraft's, nothing loads until the pin changes. Otherwise the core resolves the profile for them all and logs the list.

## The order

`carried` sorts the variants by how the most specific of each one's paths covers the aircraft: a preset, then a pattern, then a folder. Variants that cover it the same way keep the order of `aircraft.variants`. A variant with several paths counts once, by its most specific one.

## Where a `variants` list applies

A list applies to an aircraft when it names a variant the aircraft carries, or names none, and leaves out none it carries (`applies` in `variants.rs`). So:

| List | IFD aerial advertising (`ifd`, `aerial_advertising`, `basic`) | Classic aerial advertising (`aerial_advertising`, `basic`) |
| --- | --- | --- |
| none | loads | loads |
| `[basic, -ifd]` | doesn't | loads |
| `[ifd]` | loads | doesn't |
| `-ifd` | doesn't | loads |
| `[g1000]` | doesn't | doesn't |

A preset gets whatever names its folder's variant because that variant covers it too, with no rule of its own.

State and event entries, checklist items, displays, and seats are each kept or dropped this way as the profile is resolved (`Profile::resolve`, and each feature's `resolve` in `features/`). Every seat whose list applies stays. A module's entries take the lists of the imports that bring the module: an entry two imports bring with different lists keeps both, and loads wherever either applies (`Scope` in `variants.rs`), since no one list says "where `[basic, -ifd]` or `[aerial_advertising]` does". An import with no list brings its module everywhere. A display named twice applies wherever either does.

A list that applies on no aircraft the profile covers, as `[ifd, -basic]`, fails the load with `variant-none`, since every `ifd` preset sits in `basic`'s folder. A `-` with no ID, or an ID the profile lacks, fails with `variant-unknown`. [What fails a profile's load?](what-fails-a-profiles-load.md) lists them all.

## Which point of a `location` map an aircraft takes

A `location` says where a control is, for the figure's hand. A map gives a point per variant, and an aircraft takes the point of the first variant it carries, most specific first, that the map gives one (`Location::at` in `features/avatars.rs`). A preset's point beats a pattern's, and a pattern's beats a folder's, so the IFD's presets take `basic`'s point unless `ifd` has one. An aircraft that carries none of the map's variants gets no location.

Two variants that cover one aircraft the same way would fall back on the order of `aircraft.variants`. Two folders or two presets can't, since no path may be named twice, so in practice it's two patterns. When two patterns that both give an entry a point can cover one aircraft, the load fails with `location-tie`, on the later of the two in the map (`ties` in `avatars.rs`). [Why can an aircraft carry several variants?](../decisions/why-can-an-aircraft-carry-several-variants.md) says why.

## What a variant's ID and paths can be

An ID starts with a letter or `_`, then takes letters, digits, `_`, and `-`, as `a320_cfm`, or the load fails with `key-form` (`is_variant_id` in `check.rs`). One that starts with a digit, as `737`, would read as a number in `variants: [737]`, other characters would need quotes in a list, and a leading `-` would read as leaving a variant out. An ID can't be one of the format's own words, such as `pace` or `state`, which fails with `key-taken`. The profile extension's grammar and its Add panel take the same IDs.

`aircraft.variants` names at least one variant. A path fails with `variant-path` when it holds a `\`, a `*` in its folder, or `**`, or when another variant already names it, compared ignoring case.
