---
name: Building
also: [build, compile, build.ts, setup.ts, stock.ts, compile-panel.ts, figure.ts, dev.ts, new PC, setup, developer setup, dev app, install, stage, switch, release folder, Cargo, cargo-msfs, Cargo workspace, Cargo.lock, npm, lockfile, esbuild, RUSTFLAGS, crt-static, SDK, msfs-sdk.txt, bindgen, libclang, LLVM, fspackagetool, spb, stock files, stock.json, layout.json, manifest.json, target]
date: 2026-12-24
code: [tools/build.ts, tools/setup.ts, tools/stock.ts, tools/compile-panel.ts, tools/figure.ts, tools/lib/, Cargo.toml, msfs-sdk.txt, .cargo/config.toml, package.json]
replaces: [record/areas/build/01-the-build.md, record/areas/build/log.md]
---

Building turns Dual Input's code into the programs and files that run on a pilot's PC. One command, `node tools/build.ts`, does it on a developer's PC, and GitHub runs the same one for a release.

What comes out:

- **The programs:** the [tray app](../tray-app.md), the [core](core.md), which does a session's work, and the [core helper](core/helper.md), which handles its input and sound.
- **Our package,** the folder the simulator loads as an add-on. It holds all of our code that runs [in the sim](in-the-sim.md).
- **The [profile extension](../profile-extension.md),** for VS Code, with which people write the profiles that say what to sync in an aircraft.

It takes a Windows PC with the compilers for Rust and C++, Node, and Microsoft's SDK for the sim, which a script of ours downloads. It doesn't take the sim itself, except to compile the few files that only the sim can.

## Start here

- **You have a new PC:** [set it up step by step](../../notes/how-it-works/how-is-dual-input-built.md#setting-up-a-new-pc).
- **You changed something and want to see it run:** [which command to use](../../notes/how-it-works/how-is-dual-input-built.md#seeing-your-change-run) depends on what you changed. A page often needs no sim at all.
- **The build stopped with an error:** [what each one means](../../notes/how-it-works/how-is-dual-input-built.md#when-the-build-stops).
- **It works, and you want to share it:** [testing](testing.md) comes before a push, and [releases](releases.md) get it to pilots.

## How it works

- [How is Dual Input built?](../../notes/how-it-works/how-is-dual-input-built.md)
- [How is our package for the sim put together?](../../notes/how-it-works/how-is-our-package-for-the-sim-put-together.md)
- [How do we notice a sim update that changes a file we copied?](../../notes/how-it-works/how-do-we-notice-a-sim-update-that-changes-a-file-we-copied.md)
- [How does our package get into the Community folder?](../../notes/how-it-works/how-does-our-package-get-into-community.md) Community is where the sim looks for add-ons.
- [What does the Coherent GT check catch?](../../notes/how-it-works/what-does-the-coherent-gt-check-catch.md) Coherent GT is the browser the sim draws our pages with.

## Why it's this way

- [Why does one Cargo workspace hold nearly every crate?](../../notes/decisions/why-does-one-cargo-workspace-hold-nearly-every-crate.md) Cargo is Rust's build tool, and a crate is one library or program it builds.
- [Why does the build use one pinned SDK?](../../notes/decisions/why-does-the-build-use-one-pinned-sdk.md)
- [Why does the core link its own C runtime, with FMA3 off?](../../notes/decisions/why-does-the-core-link-its-own-c-runtime-with-fma3-off.md) It's why nobody may set `RUSTFLAGS`.
- [Why is our code in the sim compiled to ES2017?](../../notes/decisions/why-is-our-code-in-the-sim-compiled-to-es2017.md)
- [Why does our package ship a copy of the sim's BlurPage?](../../notes/decisions/why-does-our-package-ship-a-copy-of-the-sims-blurpage.md)

## One piece at a time

- **Our module in the sim:** [What does a Rust module for the sim need?](../../notes/findings/what-does-a-rust-module-for-the-sim-need.md)
- **Our script in the cockpit's screens:** [How does our VCockpit.js load the panel bridge?](../../notes/how-it-works/how-does-our-vcockpit-js-load-the-panel-bridge.md)
- **The tray app:** [Why is the tray app built with Tauri?](../../notes/decisions/why-is-the-tray-app-built-with-tauri.md)
- **The profile extension:** [How is the profile extension built?](../../notes/how-it-works/how-is-the-profile-extension-built.md)
- **The MCP server,** which gives an AI tool the extension's features: [How is the MCP server built?](../../notes/how-it-works/how-is-the-mcp-server-built.md)
- **Our icons:** [How are our icons and the installer's splash drawn?](../../notes/how-it-works/how-are-our-icons-and-the-installers-splash-drawn.md)
- **The docs' pictures:** [How are the pictures of our apps made?](../../notes/how-it-works/how-are-the-pictures-of-our-apps-made.md)

## After the build

- [What does CI run?](../../notes/how-it-works/what-does-ci-run.md) CI is what GitHub checks on every change.
- [How is a release made?](../../notes/how-it-works/how-is-a-release-made.md)
- [How does Dual Input install?](../../notes/how-it-works/how-does-dual-input-install.md)
