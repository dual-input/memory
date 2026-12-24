---
title: Why does one Cargo workspace hold nearly every crate?
about: [architecture/building]
date: 2026-11-27
rests_on: [what-does-a-rust-module-for-the-sim-need]
code: [Cargo.toml, src/apps/desktop/Cargo.toml, src/apps/mcp-server/Cargo.toml, src/sim-package/wasm-module/Cargo.toml, package.json, tools/check.ts]
---

So that everything we build uses the same version of each library, from one list, and the code our programs share is compiled once. The tray app and the MCP server are the two exceptions, since each would have changed how the core is compiled.

Cargo is Rust's build tool, and a crate is one library or program it builds. A workspace is a set of crates built together: they share one `Cargo.lock`, the file that names the exact version of every library, and one `target/` folder for what's built. Ours holds the [core](../../parts/architecture/core.md), its helper, our libraries, our developer tools, and even our module that runs inside the sim, which is compiled for WebAssembly rather than Windows.

We decided this on 2026-10-15 (user), and took the two exceptions out on 2026-11-01 and 2026-11-27.

## Why one

- **The module and the core speak the same messages,** defined in [one crate](why-are-messages-defined-in-one-rust-crate.md). In one workspace, both are built from the same copy of it, with the same versions of what it uses.
- **Neither build disturbs the other.** We had feared that building for the sim and for Windows in turn would compile everything again each time. It compiled nothing again ([the module's needs](../findings/what-does-a-rust-module-for-the-sim-need.md#what-the-build-needs)).
- **One version number.** Every crate takes Dual Input's version from the root `Cargo.toml`, which our programs [compare when they connect](why-does-each-program-carry-one-version-and-the-message-crates-hash.md).

TypeScript follows the same idea. One `package-lock.json` at the root names every npm package. Only the packages in `src/packages/`, the docs site, and the profile extension have a `package.json` of their own, and a feature's TypeScript has none. The extension's describes it to VS Code, and names no npm package. The docs site needs its own, since it uses a newer Tailwind CSS than our apps can.

## Why two are apart

Libraries have optional features, and Cargo turns one on for every crate in a build as soon as one crate asks for it.

The core's main loop may not draw random numbers from Windows, or a recording of a flight [couldn't be replayed](../how-it-works/how-is-a-recording-replayed.md). So its crates use the `uuid` library with random IDs turned off. Tauri, which the [tray app](why-is-the-tray-app-built-with-tauri.md) is built with, turns them on. With the tray app in the workspace, [the map check](../how-it-works/what-may-each-part-of-our-code-use.md), our check of what each crate may use, failed 10 of the loop's crates (measured 2026-11-01, Tauri 2.12.1). It would have changed other libraries the core uses too, and the core with them, depending on what was built beside it.

The MCP server gives an AI tool the profile extension's features. The library it's built on, `rmcp`, turns on the same option of `uuid`.

So each is a workspace of its own, with its own `Cargo.lock`, built into `target/desktop` and `target/mcp-server`.

## What it was chosen over

We kept no list of plans we turned down. These are the obvious ones, and what each would cost:

- **A workspace for each program.** The same library could then have a different version in each, and every shared crate would be compiled once for each.
- **Letting the map check pass what Tauri turns on.** The core would then be compiled with something its loop must never use.

## What it asks of you

### When you add a crate

The root `Cargo.toml` names most crates by folder, as in `src/engines/*` or `src/features/*/core`, so a new one in such a folder needs no edit there. Deleting a feature's folder takes its crates out the same way. The tools are named one by one.

Cargo stops with "failed to load manifest for workspace member" in two cases (measured 2026-10-18, Cargo 1.95.0):

- **A pattern matches a folder with no `Cargo.toml`,** such as an engine written in TypeScript. Add that folder to `exclude`.
- **A pattern matches no folder at all.** Add a new pattern together with its first crate, not before.

`members` and `default-members` list nearly the same patterns, so change both. `default-members` is what a plain `cargo build` builds. It leaves out our module, which only cargo-msfs, the tool made for that, can build.

### When you work on the tray app or the MCP server

- **`cargo` at the root doesn't reach them.** Run it in `src/apps/desktop` or `src/apps/mcp-server`. `node tools/build.ts` and `node tools/check.ts` cover all three.
- **Their version is written apart from the root's.** It has to match, and `node tools/check.ts` fails if it doesn't. [A release](../how-it-works/how-is-a-release-made.md) changes all three by itself.
- **Release settings are repeated.** Cargo reads `[profile.release]` only from a workspace's root, so change the three files together. One difference is on purpose: the tray app leaves out `panic = "abort"`, which ends a program at its first internal error. The tray app starts the core again after one, and nothing would start the tray app again.
- **The tray app uses the message crate too,** with its own `Cargo.lock`. If the two locks give that crate different library versions, `node tools/check.ts` fails. Run `cargo update` on the package it names, in one of the two, until they match.

### When you change our module

It has to stay a crate that makes exactly one file, or cargo-msfs refuses it. Code that tests also need goes in crates beside it, as `src/sim-package/routines` does.

### When you add a library

If the map check then fails crates you didn't touch, a new option has probably spread to them. `cargo tree -e features -i <library>` shows who turned it on.

## Where to check

- **The two builds side by side:** `experiments/areas/architecture/results/p11-workspace-2026-10-15-12-35-57.txt`, and `experiments/areas/build/results/2026-10-18-static-c-runtime.txt` for the same with today's compiler options.
- **Tauri's and `rmcp`'s options:** only the comments at the top of the two `Cargo.toml` files. No output was kept.

## History

- 2026-11-27: The tray app was the only exception, until the MCP server became the second.
- 2026-11-01: Every crate was to be in the one workspace, until the tray app joined it and the map check failed.
