---
title: What do Go to Definition, Find All References, and Rename reach?
about: [profile-extension]
date: 2026-12-06
code: [src/engines/profile-language/src/navigate.rs, tools/profile-builder/src/serve/requests.rs]
---

They reach every file an entry's key is used in: the profile, the modules it imports, and every other profile that imports one of those modules. A profile is the YAML file that tells Dual Input what to sync in one aircraft, and a module a file of entries that profiles import. An entry is read in a script as `state.<key>`, and VS Code's three commands follow that key:

| Command | From | To |
| --- | --- | --- |
| **Go to Definition** (F12) | `state.<key>` in a script | Its entry |
| | An import | The module's file. On an import written as a key, as `- gns-430:`, from the key |
| | A variant ID in a `variants` list, `-<id>` included, or as a key of a `location:` map | Its line under `aircraft:`'s `variants:` |
| | A key under an import's `exclude:` | The module's entry |
| **Find All References** | An entry | Every script that reads its `state.<key>`, and each import that excludes it |
| **Rename** (F2) | An entry's key, a `state.<key>`, or an excluded key | The key, every `state.<key>` that reads it, and each import's `exclude` that names it |

Rename reaches across the profile and the modules it imports, and across every profile that imports a module whose entry is renamed. Renaming a module's entry also renames each import's `exclude` that names it, so the profiles that exclude it keep loading rather than failing with `exclude-missing` ([what does importing a module bring?](what-does-importing-a-module-bring.md)). A new key that isn't lowercase snake_case, or that another entry in those files already has, is refused.

**Go to Symbol in Workspace** (Ctrl+T) finds an entry by its name or its key across every profile and module, each typed character found in order, ignoring case. The outline of one file, and Go to Symbol in it, are in [what does the outline show?](what-does-the-outline-show.md).

## When two profiles read different entries

A profile can exclude a module's entry and define its own under the same key. That entry is one of its own, not the module's, so a `state.<key>` reads, in each profile, the entry that profile keeps. Definition, References, and Rename follow each profile to its own, and renaming the replacement leaves the module's entry and its reads as they are.

A read in a module can then reach one entry in one profile and another in a second, as a module's entry and its replacement do, or two profiles' own entries under a key the module reads. No rename fits such a read, so Rename on it, or on either entry, changes nothing and names the module whose read stops it. A profile with no entry under the key doesn't count, since the read fails TypeScript's check there whatever a rename does.

## How they find the reads

They find reads by their text, `state.<key>`, in `profile-language`, not through TypeScript. A script may declare no `state` of its own, so every `state.<key>` in a script's text is a read of the entry `<key>` ([why can't a script declare the names Dual Input gives it?](../decisions/why-cant-a-script-declare-the-names-dual-input-gives-it.md)). A key built as the script runs, as `state[name]`, isn't found.

## Why they reach across files

A module's entries are read by profiles the author may not have open, so a rename that stopped at the open files would break them. The [language server](../../parts/profile-extension/language-server.md) reads every profile and module in the workspace, and again whenever one changes on disk, so it knows which profiles import each module ([what does the language server read, and when?](what-does-the-language-server-read-and-when.md)).

## History

- 2026-12-06: An import's `exclude` was new that day. Before, nothing excluded an entry, so a key named one entry across every profile.
- 2026-12-04: Go to Definition reached a variant from `only`, which took no `-<id>`.
- 2026-11-30: On `import: [a, b]`, Go to Definition on `b` opened `a`, since every item took the whole value's range. An import named its module by its path from `profiles/`, as `modules/gns-430`.
