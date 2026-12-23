---
title: What fails a profile's load?
about: [profiles]
date: 2026-12-18
code: [src/engines/profile-engine/src/check.rs, src/engines/profile-engine/src/report.rs, src/engines/profile-engine/src/tree.rs, src/engines/profile-engine/src/source.rs, src/engines/profile-engine/src/names.rs, src/engines/profile-engine/src/features, src/engines/profile-build/src/driver.js, src/engines/profile-build/src/lib.rs]
---

Any error that the profile engine's checker finds fails it. A profile is the file that tells Dual Input what to sync in one aircraft, and the checker reads it before anything uses it. An error stops the profile from being built, published, or loaded. A warning is advice and blocks nothing.

Each finding has a code, such as `map-form` or TypeScript's `TS2339`, a message, and the file, line, and column where it is, so every tool points at the same spot.

[Why we made any mistake fail a load](../decisions/why-does-any-mistake-fail-a-profiles-load.md) explains the reasons.

## One checker, four places

The checker is the profile engine, `src/engines/profile-engine`. The same code runs in four places:

| Where | What it checks | What an error does |
| --- | --- | --- |
| **The editor.** The profile extension's language server, while the author types | The author's files, then TypeScript's check of the scripts | Shows in VS Code's Problems panel and as a squiggle |
| **The builder**, `src/engines/profile-build`, at each save that builds | Each level of the format from 1, then TypeScript at the lowest level that passes, then whether QuickJS-ng can parse each compiled script, and last the bundle it wrote, read back at its level | No bundle is written, so nothing new reaches the sim |
| **CI** in the profiles' repository, `dual-input/profiles` | The same builder, from Dual Input's newest release | Nothing is published |
| **The core**, Dual Input's main program, as it loads a bundle | The bundle against the core's own level, with no type check, which the builder already ran | The bundle isn't loaded |

A bundle is one profile with its modules merged in and its scripts compiled, which is what pilots download. Since the builder reads its own bundle back as a core would, a bundle that CI publishes is one that a core of that level loads. If it isn't, the builder reports `bundle`, a fault of the builder's own.

An older core reads only its own level. A block or field a later release added fails there as `unknown-block` or `unknown-field`. From Dual Input 1.0, the index of published profiles gives each core a bundle at its own level, so an older core never gets one it would refuse. Until then every release is at level 1, so an older core can be given one ([when can a live profile use what a new release adds?](when-can-a-live-profile-use-what-a-new-release-adds.md)).

Some checks look only at the files an author writes, and not at a bundle: quotes, scripts written as `|` blocks, test notes, unit spellings, and the markup of notes. A bundle that holds an `import` fails with `import`, since its modules are already merged in.

## The errors

Grouped by what they're about. Most messages say what to write instead.

**Reading the file**

| Code | Fails |
| --- | --- |
| `yaml` | YAML that doesn't parse, such as a key repeated in one map; a second document after `---`; a YAML tag, anchor, or alias; a bundle that isn't UTF-8 |
| `conflict` | Lines a merge left in two versions, with `<<<<<<<` |
| `map-form` | A map in brackets, `{…}`, anywhere. The message shows it written out on its own lines |
| `quotes` | Text in double quotes outside a script, or a name's text in double quotes where it takes single ones |
| `script-block` | A script that isn't a `\|` block, such as one folded with `>` or written on the `write:` line |
| `test-note` | A test note in a script typed without its `//` |

**Blocks, fields, and files**

| Code | Fails |
| --- | --- |
| `unknown-block`, `unknown-field` | A key the format doesn't have. The message lists the ones it does have |
| `above-level` | A field from a later level of the format than the one being checked |
| `module-only` | A field only a profile may hold, such as `variants`, `location`, `seats`, or `aircraft`, in a module |
| `required` | A missing required field: a profile's `maker`, `name`, `status`, or `aircraft`; a module's `maker` or `name`; an entry's `name`, `read` or `on`, and `write`; a checklist item's `name` or `value`; a seat's `name`, `hip`, `knees`, `feet`, or `eye`; and a stepping write's `inc` and `dec` |
| `type` | A value of the wrong kind, such as a list under `notes:`, a checklist `value` that YAML reads as a number, or `maker: null` in a module, where `none` is the word |
| `status`, `owner` | A word that isn't one of the field's own |
| `module-missing` | An import that names no module. The message names the nearest one |
| `import-cycle` | Modules that import each other in a loop |
| `exclude-missing` | An import's `exclude` naming an entry that the module doesn't bring. The message names the nearest key |

**Keys**

| Code | Fails |
| --- | --- |
| `key-form` | An entry's or a checklist item's key that isn't lowercase snake_case starting with a letter, a variant ID that doesn't start with a letter or `_` and go on in letters, digits, `_`, and `-`, or a key that isn't text |
| `key-taken` | A key that's one of the format's own words, such as an entry called `range` or `state`. [Why every profile has one layout](../decisions/why-does-every-profile-have-one-layout.md) says why |
| `key-twice` | An entry's or a checklist item's key used twice across a profile and its modules |

**Entries**

| Code | Fails |
| --- | --- |
| `entry-kind` | An entry with both `read` and `on` |
| `write` | `write: none` on an event entry, or a `toggle` or a stepping write there, since an event has no value to compare or step from |
| `wrap`, `range` | A stepping write without `wrap`, `wrap: true` without `range`, a count without both, or a counted entry's write that gives its own |
| `default` | A counting `read` with no `default`, or a `default` anywhere else |
| `tolerance` | A `tolerance` that isn't a positive number, or one on a count or on a read of text |
| `pace` | A pace that isn't a whole number from 1 followed by `frame`, `frames`, or `ms`, as `2 frames` or `40ms`. `2 frame` and `40 ms` load, and the formatter writes them `2 frames` and `40ms` |
| `point` | A `location`, `hip`, `knees`, `feet`, or `eye` that isn't the right count of numbers |

**Names**, the calls such as `L('X')` that say what something in the sim is

| Code | Fails |
| --- | --- |
| `name` | A call that doesn't read as a name. This covers: a unit on `B()`, `K()`, or `H()`; `A()` without one; `value` twice; `L('1:X')`, which is `Z('X')`; a `K()` name that starts with a count, as `'2:COVER_SET'`; an `O()` with no path or an empty part; a component's name in a `K()` with characters other than letters, digits, and `_`; an `instrument()` path with an empty part; `.fallback()` after anything but `instrument()`, or of the wrong kind; and any other method after a call |
| `name-kind` | A name of the wrong kind for its field, such as `read: K(…)`, `toggle` given a variable, or `instrument()` in a `write` or an `ignore` |
| `sent-name` | An event the profile sends with an empty name, or one with characters other than letters, digits, and `_ - . : [ ]`, which our module in the sim couldn't fire |
| `value-place` | `value`, or an expression of it, anywhere but a `write` that's a name |
| `own-value` | `B()` with a number of its own in a `write`, `read`, `on`, or `ignore` |
| `line-expression` | A write line whose expression breaks a line's rules, such as one with no `value` in it, or one that uses `state`, `write()`, `wait()`, `expect()`, or another name call |

**Across entries and variants**

| Code | Fails |
| --- | --- |
| `watch-twice` | Two entries that read or follow the same name on an aircraft both apply to. Where one comes from a less specific variant, the message says which variant to leave it out of |
| `variant-unknown` | A variant ID that the profile doesn't have, or a `-` with no ID after it |
| `variant-none` | A `variants` list that applies on no aircraft the profile covers |
| `variant-path` | A `*` in a folder's name, a `**`, a `\` in a path, or a path that two variants both name |
| `variant-overlap` | Patterns that could cover one aircraft in more than 1,000 ways, too many for the checks across variants to walk |
| `location-tie` | Two variants in a `location` map that can both cover one aircraft with neither more specific |

**Scripts**, checked by the builder through TypeScript, inside QuickJS-ng

| Code | Fails |
| --- | --- |
| `TS` and a number | Any TypeScript error, such as reading an entry that's missing on one of the variants the script runs on |
| `reserved-name` | A script that declares one of the names Dual Input gives every script: `state`, `write`, `wait`, `expect`, `L`, `Z`, `O`, `A`, `B`, `K`, or `H`. `value` stays free |
| `expect-event` | `expect()` in an event entry's function, since an event has no reading to wait for |
| `quickjs` | A compiled script that QuickJS-ng can't parse |
| `compiler`, `bundle` | A fault of the builder's own |

**Only in the editor**

| Code | Fails |
| --- | --- |
| `module-errors` | A module that has errors, shown at each import of it, with the count and the first one |
| `variant-covered` | A path that another profile in the folder, or a submission waiting for approval, already covers. CI's publishing refuses two such profiles too |

## The warnings

| Code | Warns of |
| --- | --- |
| `import-twice` | A module imported twice in one file. It's brought for the variants of both imports, as one import naming them all would |
| `unit-spelling` | A unit one or two letters off a unit the SDK lists, as `Feeet`. Any other unit loads as written, since the SDK's own pages use units its list leaves out, such as `Feet per second` |
| `notes-markup` | Something in `notes` that pilots would see as typed, such as a heading, a link, or a table, and notes over several lines written without `\|`, which YAML runs together |
| `ignore-watched` | An `ignore` naming a variable that a state entry reads, which needs none |

## What the checker can't see

- **A name built inside a script.** A write function can build a name from text at run time, so the checker never sees it. As the function runs, the sync engine checks each name it sends by the same rules as `sent-name` and `name`, and a broken one fails that write. A pace given to `.every()` is checked the same way, and so is a unit, which isn't checked for spelling inside a script at all. [How a write function runs](how-does-a-write-function-run.md) has the rest.
- **Whether a name exists in the aircraft.** Only the sim knows. With the aircraft loaded, the extension shows an error box beside a name the sim refuses, and it checks each `O()` path in the flight. A profile that names something the aircraft lacks still loads.
- **Whether a write does what it should.** A write can be well formed and still leave the aircraft unmoved, or move only part of it. Run, in the extension, tries one entry in the sim, and [the Sync log](../../parts/profile-extension/sync-log.md) shows what the engine did.
- **An entry that every importing profile excludes.** The checker skips it, so its mistakes show only once a profile keeps it. The quotes of a module are still checked in the whole file.
- **Whether a display takes presses.** A `WasmInstrument|` display loads like any other. Whether it takes replayed presses depends on how the aircraft builds it, so its author tests that.

The checks that depend on variants, such as `watch-twice` and TypeScript's check of each script, work out which sets of variants one aircraft can carry, and check each set. [How a profile is checked across its variants](how-is-a-profile-checked-across-its-variants.md) explains how.

## In the code

`check.rs` walks a profile's files and builds the checked profile as it goes, and the feature modules in `features/` check their own blocks: `seats` and `location` in `avatars.rs`, `displays` in `pointer_sync.rs`, and `checklist` in `state_sync.rs`. `tree.rs` reads the YAML and reports `yaml`, `conflict`, and `map-form`, `source.rs` finds the modules, and `names.rs` reads each name call. A finding's form is in `report.rs`.

The builder's own checks are `reserved` and `expectInEvents` in `src/engines/profile-build/src/driver.js`, and `build` in `lib.rs` beside it runs the levels in order. The editor-only checks are in `tools/profile-builder/src/serve.rs` and `serve/covers.rs`.

## History

- 2026-11-26: A `WasmInstrument|` display failed the load, since pointer sync reached only HTML displays.
