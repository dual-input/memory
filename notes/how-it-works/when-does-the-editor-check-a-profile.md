---
title: When does the editor check a profile?
about: [profile-extension]
date: 2026-11-30
code: [tools/profile-builder/src/serve.rs, tools/profile-builder/src/serve/covers.rs, src/engines/profile-language/src/fixes.rs, tools/profile-builder/src/serve/requests.rs]
---

At three moments: as the author types, once typing pauses, and at each save that builds. A profile is the YAML file that tells Dual Input what to sync in one aircraft, and the profile extension's language server checks it with the same profile engine and TypeScript that the profiles' CI builds with. Each moment runs different checks:

| Moment | What it checks | Where it shows |
| --- | --- | --- |
| Each keystroke | Every check of the profile engine's but the type check | The Problems panel, and squiggles in the editor |
| 300ms after typing stops | TypeScript's check of the scripts, with the builder's own two checks of them, `reserved-name` and `expect-event` | The same |
| Each save that builds | The build's whole report, as `dualinput-profile-builder build` gives it | The same, and the Output panel's "Dual Input Profiles" |

The engine's checks run in Rust on the text in the editors, every open file's unsaved changes included ([what does the language server read, and when?](what-does-the-language-server-read-and-when.md)). TypeScript's check runs only once the engine's pass, so an entry the engine refused doesn't bury each script that reads it in TypeScript's errors. How that check runs on a thread of its own, and what a check of text that changed while it ran does, is in [how does the language server run TypeScript?](how-does-the-language-server-run-typescript.md). A build reads the saved files ([what happens when an author saves a profile?](what-happens-when-an-author-saves-a-profile.md)).

All three are merged before they show, so a fault two of them find shows once.

## What a finding shows

Each error or warning carries its code, the engine's, such as `map-form`, or TypeScript's, such as `TS2339`, at the YAML's own line and column, even for an error TypeScript finds in the program the engine writes for the scripts. [What fails a profile's load?](what-fails-a-profiles-load.md) says what each code means.

## Quick fixes

Where an error already shows its fix, a quick fix applies it:

- **`map-form`:** a bracketed map, as `write: {toggle: K('BUS', 2, 6)}`, written out on its own lines below its key, a comment after it kept on the key's line.
- **`quotes`:** a text in double quotes outside a script written in the quotes it takes, which is single quotes, or for a name's text that holds more single quotes than double, double quotes, as `A("it's", 'Bool')`.
- **`module-missing`:** the nearest module imported in place of the missing one, as `radio` for `modules/radio`. The server makes this one, since it needs the modules beside the file.

The first two are in `src/engines/profile-language/src/fixes.rs`, and the third is `nearest_import` in `tools/profile-builder/src/serve/requests.rs`.

## Modules

A module is a file of entries that profiles import ([what does importing a module bring?](what-does-importing-a-module-bring.md)).

- **An error in a module** shows in the module, and at the import of each profile it breaks, as `module-errors`, with the count and the first error, so an author in the profile sees why it won't build.
- **A module's scripts** are checked in the program of each profile that imports it, since each profile's `state` holds different keys, and every one's errors show in the module together. A module nothing imports is checked against its own entries alone. Once a profile imports it, that check's results go, since its reads of the profile's entries would each fail it.
- **While a module is missing,** as while an import is misspelled or half typed, every other check of the profile still runs, so the missing module hides no other error. TypeScript's check waits until the module is found, since each script's reads of its entries would fail it, and a build still fails on it with `module-missing`. Completion and hovers in a script still work meanwhile, from the files that read.

## Checks only the editor makes

Two checks run in the language server alone, since only it sees what they need:

- **`module-errors`**, above, which needs the profiles that import each module.
- **`variant-covered`**, at a path of a profile's variants that another profile in the folder covers, or that a submission waiting for approval covers. The extension fetches the waiting submissions from [the submission bot](../../parts/profiles/submission-bot.md) and hands them to the server, so an author learns as they type that their aircraft already has a profile, rather than after writing a whole one. A waiting submission's error lands only on a profile that isn't live yet, so a fix to a live profile goes ahead (`serve/covers.rs`). Publishing refuses two such profiles too ([how is a profile published?](how-is-a-profile-published.md)).

## What the editor can't check

Whether a name exists in the aircraft is something only the sim knows. With the aircraft loaded in a session, the extension shows [an error box beside a name the sim refuses](how-does-the-extension-show-live-values.md#when-a-name-is-wrong).

## History

- 2026-11-30: A missing module failed the whole load in the editor too, so while one was missing, every other error of the profile, TypeScript's among them, went from the editor. Its error named no module, and there was no quick fix for it. The user found that completion did nothing on the line under the C172's `import:`, and our review of everything the editor does with an import found these.
