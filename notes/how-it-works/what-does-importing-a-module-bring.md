---
title: What does importing a module bring?
about: [profiles/modules]
date: 2026-12-15
code: [src/engines/profile-engine/src/source.rs, src/engines/profile-engine/src/check.rs, src/engines/profile-engine/src/blocks.rs, src/engines/profile-engine/tests/exclude.rs, src/engines/profile-engine/tests/scoped.rs]
---

Everything the module holds: its entries, its displays, its checklist items, and the modules it imports in turn, applied to the variants the import names, less the entries its `exclude` leaves out. A [module](../../parts/profiles/modules.md) is a file of entries that many aircraft share, and its entries load as if the profile had written them.

```yaml
import:
  - fuel
  - asobo_mpa_g1000:
      variants: g1000
      exclude:
        - g1000_softkey_1_mfd
        - g1000_map_range_mfd
```

## How an import names its module

An import is the module's path from `profiles/modules/`, without `.yaml`, so `gns-430` is `modules/gns-430.yaml` and `garmin/gns-430` is `modules/garmin/gns-430.yaml` (`module_file` in `source.rs`). A path that would leave that folder, with a leading `/`, a `\`, a `:`, or a `.` or `..` part, fails with `module-missing`.

An item of `import` is a name, or a list item written as a key with its fields below it, as `- asobo_mpa_g1000:`. Those fields are `variants` and `exclude`, in that order. A key with nothing below it, `- gns-430:`, is the name alone, as an author leaves it while typing. A single import may stand without a list, as `import: fuel`.

The engine reads the profile, then each module once, in the order it's first imported, which is also the order a bundle holds their entries in. A module that a second import reaches isn't read again.

## Where it applies

What brings a file decides where it applies (`Brought` and `brought` in `source.rs`):

- **The profile's own entries** apply wherever their own `variants` say.
- **A module the profile imports** applies to that import's `variants`, or to every variant when the import has none.
- **A module that a module imports** comes in through whatever brought that module, with its `variants` and its `exclude`, since a module's own import can hold neither.

So an import for `g1000` brings the G1000 module's entries, displays, checklist items, and imported modules to the `g1000` variant alone. A bundle has no `import`, so each entry a module brought carries its import's list as its own `variants`. An entry that two imports bring with different lists keeps both, and [which variants an aircraft carries](which-variants-does-an-aircraft-carry.md) says how a list applies.

Two modules imported for variants no aircraft carries together may both read the same variable, as two radios do. `watch-twice` fails only where both apply.

## What `exclude` leaves out

`exclude` lists exact entry keys, with no `*`. Each key leaves that entry out, whether it's in the module itself or in a module it imports.

The checker drops an entry that every import bringing it excludes before reading it (`Brought::keeping`, called from `entries` in `check.rs`). The entry is then in none of the profile's files:

- `key-twice` doesn't count it, so the profile may define its own entry under the same key.
- TypeScript's check doesn't declare it, so a write function that reads `state.<key>`, the profile's or another of the module's, fails as a read of a key no entry has. Once the profile defines its own entry under that key, those reads reach the profile's.
- The bundle doesn't hold it, so `exclude` adds nothing to a bundle.
- Its mistakes aren't checked, so an error in an entry that every importing profile excludes shows only once a profile keeps it. The quote check still reads the whole file.

`exclude` reaches entries alone, not checklist items or displays. A checklist item's key in it names nothing the import brings and fails with `exclude-missing`.

## A module two imports reach

It applies wherever either import does, and to every variant once either import has no `variants`. Each import's `exclude` holds only for that import, so an entry one of them excludes stays wherever the other applies.

In `an_entry_two_imports_bring_stays_where_one_keeps_it`, module `gns` imports module `adf`. The profile imports `gns` for `basic`, excluding `adf`'s entry, and imports `adf` itself for `g1000`. The entry loads on `g1000` aircraft and not on `basic` ones.

The same module named twice in one file is the warning `import-twice`, and it's brought for the variants of both, as one import naming them all would be. [Why does the importing profile say where a module applies?](../decisions/why-does-the-importing-profile-say-where-a-module-applies.md) explains why the two join rather than fail.

## A profile's own entry under a module's key

Without `exclude`, it fails with `key-twice`, since an entry's key is unique across the profile and its modules. The error sits at the second definition, which is the module's, since the profile is read first.

With the module's entry excluded, the profile's entry replaces it, and the bundle holds the profile's (`a_profile_replaces_an_entry_it_excludes_with_its_own`).

## What fails

| Code | Fails |
| --- | --- |
| `module-missing` | An import that names no file, or a path outside `profiles/modules/`. The message names the nearest module: one with the same file name in another folder, as `garmin/gns-430` for `gns-430`, or one a letter or two off. It never names a module that imports this one, which would make a cycle |
| `import-cycle` | Modules that import each other, at the import that closes the loop |
| `exclude-missing` | An excluded key that names no entry this import brings, as "`gns` brings no entry `gns_cmo`, so there's nothing to exclude. The nearest is `gns_com`". So a module that renames an entry fails every profile that excludes it. An import whose module is missing adds no error for its keys beside its `module-missing` |
| `module-only` | `variants` or `exclude` in a module's own import, and anything else a module can't hold |
| `type` | An item written as a key with no dash, with more than one key, or with something other than fields below it |
| `unknown-field` | A field of an import other than `variants` and `exclude` |
| `variant-unknown` | An import's `variants` naming an ID the profile lacks |
| `key-twice` | A key defined in two files and not excluded |
| `import` | An `import` in a bundle, whose modules are already merged in |

A missing module or a cycle fails the whole build. In the editor, the rest of the profile is still checked while an import is missing (`partial_source`).

[What fails a profile's load?](what-fails-a-profiles-load.md) lists every other check.

## In the code

`source.rs` finds and reads the modules, and works out what brings each one. `check.rs` reads each import's fields (`listed`), records the keys each import brings, and checks the excluded keys against them once every file is read (`across`). `blocks.rs` holds an import's fields, `IMPORT_ITEM`. The tests are `tests/exclude.rs` and `tests/scoped.rs` in `src/engines/profile-engine`, and the read of an excluded entry is tested in `src/engines/profile-build/tests/checks.rs`.

## History

- 2026-12-15: A module held no checklist items, so an import brought none.
- 2026-12-06: An import took only `variants`, so a profile had no way to leave out or replace an entry a module brought.
- 2026-12-04: An import's list of variants was called `only`.
- 2026-12-02: An import was a name alone, and every module applied to every variant.
- 2026-11-30: An import was the module's path from `profiles/`, as `modules/gns-430`.
