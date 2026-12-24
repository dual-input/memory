---
title: Why does the build use one pinned SDK?
about: [architecture/building]
date: 2026-10-18
rests_on: [what-does-a-rust-module-for-the-sim-need]
code: [msfs-sdk.txt, tools/setup.ts, tools/msfs-sdk/, tools/lib/sdk.ts, src/engines/simconnect-types/build.rs, src/engines/sim-edge/build.rs, src/engines/sim-edge/src/simconnect.rs, src/sim-package/wasm-module/build.rs, src/sim-package/wasm-module/src/bindings.rs]
---

So that a commit always builds against the same SDK, on every PC and in any year. The SDK is Microsoft's kit for making add-ons for the sim. It holds the descriptions of everything Dual Input can ask the sim for, and `SimConnect.dll`, the library our core reaches the sim through. A newer one can change what we ship, so moving to it should be a change somebody makes and tests, not something that happens because a PC was set up a week later.

The version is one line in `msfs-sdk.txt`, at the root of the repository: `1.8.1`. We decided this on 2026-10-18 (user).

## Why

- **A new SDK does change things.** From 1.7.3 to 1.8.1, 8 of the 153 headers for code inside the sim changed, and so did one type in SimConnect's own header, and `SimConnect.dll` itself (compared file by file, 2026-10-18).
- **An old commit can be built again.** To hunt a bug in a pilot's [recording](../how-it-works/how-is-a-recording-replayed.md) we may need to rebuild the version they flew, with more logging. That build should use the SDK theirs did.

## What it was chosen over

**The newest SDK, which cargo-msfs installs.** cargo-msfs is the tool that builds our module for the sim. It can download the SDK too, but only the newest, with no way to name a version (read in cargo-msfs v1.1.0, `src/sdk.rs`). Two developers who set up their PCs a month apart could build different programs from the same commit. We don't use its `install` and `update` commands.

## How it's fetched

`node tools/setup.ts` runs a small program of ours, `tools/msfs-sdk`, whenever the installed version isn't the one in `msfs-sdk.txt`. It's adapted from cargo-msfs's own code, under its MIT license.

1. It downloads that version's installer from Microsoft, 653 MB for 1.8.1.
2. It unpacks the files out of the installer without running it, so nothing is installed in Windows and no administrator is asked for.
3. It checks that it got every file the installer lists.
4. It swaps the finished folder in at `%APPDATA%\cargo-msfs\data\msfs2024`, where cargo-msfs looks, so a download that fails halfway leaves the old SDK as it was. A `version.txt` there names the version.

That copy is apart from an SDK installed with Microsoft's own installer. A PC can have both. [Compiling the pilots' figures](../how-it-works/how-is-our-package-for-the-sim-put-together.md#compiling-them-again) uses the other one.

`node tools/build.ts` and two build scripts compare `version.txt` with `msfs-sdk.txt`, and stop if they differ: "msfs-sdk.txt names SDK 1.8.1, but SDK 1.7.3 is installed in …; run node tools/setup.ts". So a pull that brings a new version can't build with the old one unnoticed.

## Our declarations come from its headers

Rust needs a declaration of each type, number, and function of the sim's that we use. A wrong one is hard to find: a width we once got wrong by hand compiled and loaded, and [then made the sim's calls fail](../findings/what-does-a-rust-module-for-the-sim-need.md#simconnect-opens-and-then-its-calls-fail). So bindgen, a tool that translates C headers, makes every type and number from the SDK's own headers, and most of our module's functions.

| For | Made at the build | Written by hand |
| --- | --- | --- |
| The core | SimConnect's types and numbers, in `src/engines/simconnect-types` | The functions it calls, in `src/engines/sim-edge/src/simconnect.rs`. Their types are bindgen's |
| Our module | Types, numbers, and functions, in `src/sim-package/wasm-module/build.rs` | `execute_calculator_code`, in `src/bindings.rs` there. It's in an old header bindgen doesn't read |

What bindgen makes isn't in the repository. It's made again when the SDK changes, since bindgen tells Cargo which headers it read.

`SimConnect.dll` comes from the same folder. The build puts it beside the core, and a release [ships it](../how-it-works/how-is-dual-input-built.md#what-the-release-folder-holds).

## Moving to a newer one

1. Change the version in `msfs-sdk.txt`.
2. Run `node tools/setup.ts`, then `node tools/build.ts`. A type that changed can show as a compile error.
3. Compare the functions declared by hand with the new headers, `SimConnect.h` and `gauges.h`. Nothing else notices if one of those changed.
4. Run `node tools/check.ts`, and fly with the build. Whether the sim still takes our module, and answers the core, only shows there.
5. Commit `msfs-sdk.txt` with whatever else had to change. GitHub's runs keep a copy of the SDK for each version, so the first one after the change downloads it.

To look at another version without touching your own, run `cargo run --release -p dualinput-msfs-sdk -- <version> --into <folder>`.

**Pilots on an older sim** are the thing to watch. A module built with 1.8.1, which belongs to sim version 1.9, ran on sim 1.8.16, but it called nothing that was new (measured 2026-10-08). What happens when it does is unverified, and so is whether 1.8.1's `SimConnect.dll` works with a 1.8 sim.

## If Microsoft stops serving an old one

Then a commit that needs it can't be built on a PC that doesn't already have it. We'd have to move that code to a newer SDK, or find a copy someone kept. We keep none.

It hadn't happened when we looked. Microsoft's list linked only the newest two of 33 versions, but each of the 10 we asked for could still be downloaded, back to 0.9.3 (measured 2026-10-18). Nobody promises that they stay.

Replaying a pilot's recording doesn't depend on it. That uses [the core their release shipped](../how-it-works/how-is-a-recording-replayed.md), and only a rebuild with more logging needs the old SDK.

## In the code

The SDK's folder is written in several places, so change them together: `sdkFolder` in `tools/lib/sdk.ts`, `sdk_folder` in `tools/msfs-sdk/src/main.rs` and in `src/engines/simconnect-types/build.rs`, the cache steps of `ci.yml` and `release.yml` in `.github/workflows/`, and `tools/build.test.ts`. `src/engines/sim-edge/build.rs` gets it from `simconnect-types`, links the core with `SimConnect.lib`, and copies the DLL. `tools/build.test.ts` tries a build with no SDK and with the wrong one.

## Where to check

`experiments/areas/build/results/2026-10-18-msfs-packages-and-sdk.txt` has the downloads we asked for, and the two SDKs compared.

## History

- 2026-10-18: The build was to use whichever SDK cargo-msfs had installed, the newest at the time, and print its version.
