---
title: How does the builder build a bundle?
about: [profiles/bundles]
date: 2026-12-16
code: [src/engines/profile-build/src/lib.rs, src/engines/profile-build/src/driver.js, tools/profile-builder/src/main.rs]
---

The builder takes the profile and its modules and checks them. Then it type-checks and compiles every script with TypeScript, writes the bundle, and reads that bundle back as a core would. A [bundle](what-does-a-bundle-hold.md) is the one file a pilot's PC loads. The builder is the only thing that makes one: the profiles' CI runs it to publish, and the profile extension runs it on each save, with the same code (`build` in `src/engines/profile-build/src/lib.rs`).

## The steps

1. **Parse.** The profile and every module it imports are read and parsed. A module that's missing, or modules that import each other, stop the build here.
2. **Check each level.** The profile is checked at each level from 1 up to the builder's own `LEVEL`. That's every check but the type check. If no level passes, the build fails with the report at the builder's own level.
3. **Type-check.** For each level that passed, from the lowest up, TypeScript checks every script against that level's declarations. The first level that passes both checks is the bundle's level. If none passes, the build fails with the last level's errors. How a level is worked out, and why, is in [what is a level of the profile format?](what-is-a-level-of-the-profile-format.md).
4. **Compile.** Every script is compiled to JavaScript at ES2020, the one target for every level, so the syntax a released core has to parse never changes. Each compiled script is then parsed as a module in a QuickJS-ng runtime apart from the compiler's, without running it. A script the [sandbox](../../parts/profiles/sandbox.md) couldn't parse fails the build with `quickjs` at its place.
5. **Write and read back.** The bundle is written, then read with the same `read` a core runs, at the bundle's own level. A bundle that fails there is a fault of the builder's, and fails with `bundle`. Then the bundle is hashed.

At each step, an error means no bundle. The report still holds every error and warning at its file, line, and column, and nothing is written. So a failed save leaves the last good bundle in the local folder ([what is the local folder?](what-is-the-local-folder.md)). What each check refuses is in [what fails a profile's load?](what-fails-a-profiles-load.md).

TypeScript runs as its own `typescript.js` inside QuickJS-ng, a small JavaScript engine, in a runtime of the builder's own. It doesn't run in the sandbox, whose limits and missing clock are for profiles' scripts, not our compiler. [Why does the builder run TypeScript 6.0.3 inside QuickJS-ng?](../decisions/why-does-the-builder-run-typescript-6-inside-quickjs-ng.md) explains the choice.

## Only what changed runs

A `Compiler` keeps what it found in each check file, and what each script compiled to, keyed by their text. A check file's key also covers the level's declarations and whether it holds an event's script. So a build after an edit runs TypeScript only on what the edit changed. In the profile extension, a save's build usually finds its scripts already checked by the check that ran when typing paused. CI's run keeps one `Compiler` for every profile it publishes, and `watch` keeps one across its rebuilds. Once it holds more than 10,000 texts of either kind, a `Compiler` keeps only the ones of that kind its last call was handed, so a long editing session doesn't keep growing it.

All the scripts compile in one call to TypeScript, since each call parses afresh. Compiling each script in a call of its own cost far more ([can TypeScript's compiler run inside QuickJS-ng?](../findings/can-typescripts-compiler-run-inside-quickjs-ng.md)).

## Its budgets

- **2 seconds** for a profile at one level, the compiler's load included. The bench checks it with a made-up profile of 300 write functions.
- **128 MB** of memory. Past that, QuickJS-ng throws, and the build fails with `compiler`, so a runaway build fails rather than slowing everything else.
- **An 8 MB stack.** TypeScript's checker recurses deeply, so the builder runs on a thread with an 8 MB stack. QuickJS-ng's own stack limit sits 1 MB below that, so QuickJS-ng throws before the thread overflows.

What builds measured against these is in [can TypeScript's compiler run inside QuickJS-ng?](../findings/can-typescripts-compiler-run-inside-quickjs-ng.md).

## The builder program

The program is `dualinput-profile-builder`, built from `tools/profile-builder`. A profile is a file in a folder named `aircraft`, whose parent is the profiles' folder that imports are found from.

| Command | What it's for |
| --- | --- |
| `build <profile or folder> [--out <folder>]` | Builds each profile and prints its report, with its level and hash. With `--out`, it writes each bundle there under its profile's file name, replacing the last one. It writes a file beside the bundle and renames it into place, so a core never reads half a bundle. Pointed at the local folder, that's a bundle to test ([what is the local folder?](what-is-the-local-folder.md)) |
| `watch <profile or folder> --out <folder>` | The same, built again whenever a YAML file under the profiles' folder changes, checked every 300ms |
| `publish --released <level> --profiles <folder> --pages <folder>` | CI's: builds every profile and lays out the profiles' site, at levels some release can read ([how is a profile published?](how-is-a-profile-published.md)) |
| `credits <folder>` | Prints who wrote how many lines of each profile and module, and fails on a commit nobody can be credited for ([Profiles credit everyone who wrote them](../changes/2026-12-16-profiles-credit-who-wrote-them.md)) |
| `format <profile, module, or folder> [--check]` | Writes a file in the format's layout, or with `--check` fails on one that isn't in it, as CI runs it ([why does every profile have one layout?](../decisions/why-does-every-profile-have-one-layout.md)) |
| `serve` | The [profile extension](../../parts/profile-extension.md)'s language server, which checks as an author types and builds each save into the local folder |
| `levels` | Writes each level's schemas, `profile.json` and `module.json`, and its declarations, `declarations.d.ts`, into `src/engines/profile-engine/levels/<n>/`. They're committed, and `node tools/check.ts` writes them again and fails on a difference ([what is a level of the profile format?](what-is-a-level-of-the-profile-format.md)) |

`publish`'s three flags and the `levels` command were settled while building stage 10, on 2026-10-24.

### Where it ships

The builder ships inside the profile extension's `.vsix`. So an author builds and tests a bundle in their own Dual Input with no setup, and nothing to install beyond the extension. The builder is a Windows program, so an author on macOS or Linux, where we don't support writing profiles, gets no extension and has no way to send a change ([why does v1 ship a VS Code extension for writing profiles?](../decisions/why-does-v1-ship-a-vs-code-extension-for-writing-profiles.md#what-it-leaves-out)). The profiles' CI, in `dual-input/profiles`, takes the builder from the `.vsix` of Dual Input's newest release. So a profile that needs a field no release can read yet fails its check there, rather than going live. The core team also runs it from Dual Input's repository.

The docs show authors what this looks like from their side: testing a save in [Testing](https://docs.dualinput.app/profile-authors/testing), and sending a change to go live in [Submit your profile](https://docs.dualinput.app/profile-authors/submit-your-profile).

## History

- 2026-12-16: The program had no `credits`.
- 2026-12-05: A `Compiler` kept nothing between calls, so each build checked and compiled every script again.
- 2026-11-22: The program had no `serve` or `format`, and ran only from Dual Input's repository, for the core team. No release carried it.
