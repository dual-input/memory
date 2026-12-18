---
title: Why does the importing profile say where a module applies?
about: [profiles/modules]
date: 2026-12-06
rests_on: []
code: [src/engines/profile-engine/src/source.rs, src/engines/profile-engine/src/check.rs, src/engines/profile-engine/src/blocks.rs]
---

Because a module is shared between aircraft and can't know any of them. A [module](../../parts/profiles/modules.md) is a file of entries for an instrument many aircraft have, such as the GNS 530. Variant IDs, the names a profile gives to versions of its aircraft, belong to each profile, and the same instrument sits in a different place in every cockpit. So a module names no variants and no locations, and the profile that imports it says which variants get it and which of its entries to leave out.

## Why a module names no variants or locations

A module can't hold `variants` anywhere, on its entries, checklist items, displays, or its own imports, and its entries can't hold `location`, the point a crew member's figure reaches for. Each fails with `module-only`. This held from the format's first design in October 2026: the C172 calls its Classic `base`, and another aircraft with a GNS 530 would call its versions something else.

The cost is that an imported entry has no location. A change to it from a home cockpit's switch or a key binding brings no reach from the figure, though a click on the control still does. A profile could give a module's entries locations by key later, as an added field, and that waits for a profile that needs it.

## Why the import scopes a module

Until 2026-12-02 an import was a name alone, so every module applied to every variant. The C172's profile covers the Classic, the IFD versions, and the G1000, and the GNS 530 is only in the Classic. So an import took a list of variants, now `variants:`, and brings everything its module holds to those variants alone: its entries, its displays, its checklist items, and the modules it imports.

## Why `exclude` takes exact keys

A profile also needed to drop or replace a module's entry, as another aircraft taking the G1000 module without some of its buttons would. On 2026-12-06 we gave an import `exclude`, a list of the module's entry keys, with these rules, agreed the day before:

- **Exact keys only, with no `*`.** A pattern would drop an entry that a module adds later, and nobody would see it go.
- **A key the import doesn't bring fails the load**, with `exclude-missing`. A module that renames an entry then fails every profile that excludes it, rather than quietly bringing the renamed entry back.
- **A profile replaces an entry by excluding it and defining its own under the same key.** Without the exclusion, a key in two files still fails with `key-twice`.
- **A read of an excluded entry fails** as a read of a key no entry has, until the profile defines its own.

## Why `exclude` reaches a module's own imports

A module that the profile's module imports comes in through that import, carrying its `exclude`, as it carries its `variants`. We chose that over a module's own entries alone. Otherwise a profile couldn't drop an entry of a module that the G1000 module imports: importing that module itself with `exclude` would leave the entry still coming in through the G1000's import.

A module can't use `exclude` in its own imports, as it can't use `variants`. It has no say over which of another module's entries a profile gets.

## Why two imports of one module join rather than fail

When two imports reach one module, it applies to the variants of both, and to every variant once either has no list. Each import says the module belongs on its variants. Refusing two imports with different variants was the other choice, and it would have made an author restructure modules that each bring a third.

`exclude` follows the same rule: an entry that one import excludes stays wherever the other applies. Naming one module twice in the same file is only the warning `import-twice`, whose message says to import it once with every variant it applies to.

## What we accepted

- **The checker skips an excluded entry**, so a mistake in an entry that every importing profile excludes shows no error until a profile keeps it. We accepted that on 2026-12-06. The check of a module's quotes still reads the whole file.
- **Some things can't be excluded yet**: a module's displays and checklist items, and an entry on some variants alone. Each waits for a profile that needs it.

[What does importing a module bring?](../how-it-works/what-does-importing-a-module-bring.md) has how it works today.

## History

- 2026-12-06: A profile couldn't leave out or replace an entry a module brought, and a key defined in two files always failed the load.
- 2026-12-02: A profile couldn't limit a module to some of its variants: every import applied everywhere.
