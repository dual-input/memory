---
title: What may each part of our code use?
about: [architecture/code-layout]
date: 2026-11-25
code: [tools/map-check.ts, tools/map-check.test.ts, clippy.toml, Cargo.toml]
---

Only what's below it. A feature may use the platform and engines, the platform may use engines, and an engine may use only simpler engines. No feature may use another feature.

An engine is a library that knows nothing of the program around it, the platform is the services everything shares, and a feature is one thing a pilot gets ([where each one lives](where-does-each-piece-of-our-code-live.md)). The code calls these three tiers, and each folder in one a unit. `tools/map-check.ts`, the map check, reads every dependency and import and fails a change that breaks a rule here.

## The tiers

| This code | May use | May not use |
| --- | --- | --- |
| An engine | Engines on a lower [line](#the-lines) | The platform, or a feature |
| The platform in the core | Engines, and platform crates on a lower line | A feature, or the platform outside the core |
| The platform outside the core | Engines, and the rest of the platform outside the core | A feature, or the platform in the core |
| A feature | Depends on [which part of it](#a-features-parts) | Another feature |
| A package our screens share, in `src/packages/` | Other packages | Everything else |
| A program, in `src/apps/`, or what the sim loads, in `src/sim-package/` | Any of the above | Another program, or a tool |
| A tool | Anything, other tools too | A program |

The core is the Dual Input program that runs a session on each pilot's PC. Some of the platform runs outside it: in our module inside the sim, in the cockpit's panels, and in our apps' screens.

Some rules cut across the table:

- **Nothing may use a program, and only a tool may use a tool.** The one exception is `src/sim-package/routines`, the list of our module's routines, which the core also links so that tests can run them without the sim.
- **The routine host may use only `messages`**, since it runs in our module.
- **The three page shells may not use each other.** They're the EFB app's, the banner's, and the tray app's window. What two of them draw goes in a package ([why](../decisions/why-is-the-kit-a-package-in-this-repository.md#what-may-import-what)).
- **Only screens may use a package:** the page shells, a feature's `efb/` and `desktop/`, the programs, and the tools.
- **The platform may not name a feature,** not even its module in `messages`.
- **A feature may not name another's module** in `messages` or in the profile engine. [It hears of others through the platform](../decisions/why-does-a-feature-reach-another-only-through-the-platform.md), and only the platform may define such news, which the code calls a moment.
- **Only our tools may use `profile-language`,** the editor's features for profiles.
- **Only two crates may declare a function from outside Rust:** `sim-edge` and our module, for the sim's own. The core's program may declare one more, `_set_FMA3_enable` ([what for](../decisions/why-does-the-core-link-its-own-c-runtime-with-fma3-off.md)).

### A feature's parts

| Part | May use |
| --- | --- |
| `core/` | Engines, apart from the ones that [run at the core's edge](#code-on-the-cores-loop), and the platform in the core. Not its own routines |
| `routines/` | The routine host, and the same engines |
| `panel/` | The panel bridge, and the types in `messages` |
| `efb/` | The EFB app's shell, the types in `messages`, and packages |
| `desktop/` | The tray app window's shell, the types in `messages`, and packages |

Its TypeScript parts may also import from each other.

### The lines

Within the engines, and within the platform in the core, a unit may use only units on a lower line of its table. Two on one line may not use each other. Cargo, Rust's build tool, refuses only a circle, so without this a sideways dependency would slip in.

| Line | Engines |
| --- | --- |
| Top | `sync-engine`, `profile-build`, `profile-language`, `sim-edge`, `stand-in-sim` |
| Middle | `sandbox`, `profile-engine`, `recording-format`, `aircraft-model`, `sim-client`, `sim-awareness`, `transport`, `page-client` |
| Bottom | `messages`, `simconnect-types`, `msfs-gltf`, `msfs-rpn`, `ray-cast`, `object-mirror` |

| Line | The platform in the core |
| --- | --- |
| Top | `tape` |
| 5 | `profile-loader`, `cockpit-stream`, `sim-variables` |
| 4 | `session` |
| 3 | `sim-service`, `network`, `core-helper-service`, `recording` |
| 2 | `clients` |
| Bottom | `kernel` |

## Code on the core's loop

The core does its work [on one thread, its loop](../decisions/why-does-the-core-run-everything-on-one-loop.md), so that a recording of what came in can be replayed exactly. That only works if nothing on the loop reads a file, a clock, or the network, or draws a random number by itself. What does those things is called the core's edge.

These rules hold for a crate by where it is, whether or not it ever runs on the loop: every crate outside `src/apps/`, `src/sim-package/`, and `tools/`. Three engines are left out, since they're edge code: `sim-edge`, `transport`, and `stand-in-sim`. The first check below also leaves out `profile-language`, which only tools use, and the second doesn't.

Two checks hold them:

- **The map check** fails a loop crate that reaches a crate known to do I/O, directly or through any others. Those are our three edge engines, and the outside crates listed as `IO_CRATES` in the script. That list includes `getrandom`, which draws random numbers from Windows.
- **Clippy, Rust's linter,** fails a call to a function listed in the root's `clippy.toml`, such as `Instant::now` or `std::fs::read`. Each entry says what to do instead. It also fails a loop over a `HashMap`, whose order changes from run to run.

The left-out crates in `src/engines/` that do edge work are named in three places, which change together: `EDGE_ENGINES` in the script, and the comments in `clippy.toml` and the root `Cargo.toml`. A new one also needs an empty `clippy.toml` of its own.

Crates that end up in our module may also not use the commonest ways a Rust program crashes, such as `unwrap`, because [a crash there stops everything we run in the sim](how-does-our-module-run-a-features-routine.md#adding-one).

## How the map check works

```sh
node tools/map-check.ts
```

`node tools/check.ts` runs it too, and so does CI on each pull request that changes code. It takes a file's unit from its folder, then reads three things:

- **Rust's dependencies,** from `cargo metadata`, which lists every crate in a build, other people's too. It counts only what ends up in a program. What a crate needs for its build or its tests is free.
- **TypeScript's imports,** from the TypeScript compiler, for each `tsconfig.json`. Imports of a type alone count too. esbuild, which bundles our pages, leaves those out of its own list, so we don't use that (measured 2026-10-15).
- **Our Rust source,** searched for what neither shows: outside functions, moments, and the names of features' modules.

Each finding is one line, with the rule, the place, and what it uses:

```text
loop-io: src/engines/example reaches helper -> tokio
```

## When it fails

Move the code to where its use is allowed, rather than changing the rule. Which way depends on what it says:

| Rule | What to do |
| --- | --- |
| `unmapped` | The folder is new, or misnamed. [Add the unit](where-does-each-piece-of-our-code-live.md#adding-a-crate-or-a-folder) to the lists at the top of the script |
| `down-the-tiers`, `lines-below` | What you need sits too high. Move the shared piece down, often into an engine, or pass the value in from above |
| `outside-the-core` | The two run in different programs. Send [a message](../../parts/architecture/messages.md) between them |
| `feature-on-feature` | Go through the platform, or move what both need into it |
| `platform-names-feature` | Let the feature register what the platform should know, so the platform needn't know the feature |
| `feature-moments` | Raise the moment from the platform crate that decides the thing |
| `feature-parts` | Check the table of [a feature's parts](#a-features-parts). In TypeScript, the shell usually has what you want |
| `nothing-on-apps` | Move the shared piece out of the program or the tool, into an engine or the platform |
| `packages`, `pages-apart` | Put what several screens draw in `src/packages/`, and leave everything else out of there |
| `loop-io` | The chain it prints ends in the crate that does I/O. Do that work at the edge, or turn off the feature of the outside crate that brings it in |
| `tool-engines` | Move the use into a tool |
| `foreign-functions` | Use a crate that has the function already, such as `windows-sys`, in a program or at the edge |

A `loop-io` finding can come from a crate that did nothing. Cargo turns on an outside crate's options for everyone who uses it in the same build, so one program's needs can bring I/O to the loop. Tauri did that when the tray app was in the main build, and failed ten crates. That's why the tray app and the MCP server are [built apart](../decisions/why-does-one-cargo-workspace-hold-nearly-every-crate.md).

If a rule itself is wrong, change the script, and add a case to `tools/map-check.test.ts` that breaks the new rule. The tests build a small made-up tree for each one. Then change this note.

## What it can't see

- **An outside crate that does I/O and isn't on the list.** It passes, and so does one that reads the clock. So read what a new dependency of a loop crate does before adding it, and put it in `IO_CRATES` if it belongs there.
- **What the tray app and the MCP server depend on.** They're built apart, so it searches only their source. The one crate of ours either has is `messages`, in the tray app.
- **`src/backend`, `src/bot`, `src/relays`, and `src/docs-site`.** It has no rules for them.
- **TypeScript that no `tsconfig.json` takes in.**
- **Some ways to write a name.** The search reads text, so it misses a module behind another name, or one nested deep in a `use`. After `//` in a string, such as a web address, it skips the rest of the line.
- **The platform naming a feature's module in the profile engine.** It looks for that only in `messages`.

## Why a script of our own

cargo-deny, the usual tool for banning a dependency, needs a list for each crate of who may use it. The script holds each rule once, and covers both languages (user, 2026-10-15). [Why the code is split this way at all](../decisions/why-is-our-code-a-platform-engines-and-features.md) is a note of its own.

The measurements are in `experiments/areas/architecture/results/p12-map-inputs-2026-10-15-13-42-40.txt`.
