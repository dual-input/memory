---
title: Why is Dual Input written in Rust and TypeScript?
about: [architecture/code-layout]
date: 2026-11-01
rests_on: [what-does-a-rust-module-for-the-sim-need]
code: [rust-toolchain.toml, package.json, src/engines/simconnect-types, src/sim-package/wasm-module, src/apps/core-helper, src/apps/desktop]
---

Because Rust could do every job that needs a program of its own, and its tray icon took the least memory of the four we measured. Everything else runs in a browser or another JavaScript engine, where TypeScript is the natural choice. The user chose Rust on 2026-10-08, once a small test of each job had worked in it, and a test in a flight the next day bore that out.

## What the language had to do

Dual Input isn't one program. Between them, its programs have to:

- **talk to the sim** through `SimConnect.dll`, the library Microsoft ships for it;
- **run inside the sim,** as a module compiled to WebAssembly;
- **run scripts that other people wrote,** those in aircraft profiles, and stop one that never ends or eats all the memory;
- **sit in the tray from login,** all day, and cost next to nothing;
- **reach into Windows** for one program's sound, and for keys pressed while the sim has the focus.

One language for all of it means that both ends of a connection can share the code that defines a message. An earlier tool of ours had its messages to the sim written twice, in TypeScript and in C++, and only one test would notice if they differed.

## What we tried in Rust first

| The job | What the test did | When |
| --- | --- | --- |
| Talk to the sim, at its menu | Connected, followed the sim's events, traded messages with the menu's page, and traded data with our module | 2026-10-08 |
| Talk to the sim, in a flight | Kept the stick's input from a complex aircraft, the A2A PA-24, before the aircraft got it. Also created other aircraft with their liveries, read the camera, and worked a cockpit control | 2026-10-09 |
| Run inside the sim | Ran in every frame, at the menu and through that flight, and answered everything the program outside sent | 2026-10-08 and 09 |
| Sound and keys | Recorded one program's sound at the level it played, and heard key presses while another window had the focus | 2026-10-08 |
| The tray | Showed an icon for a minute, in 1.0 MB of memory | 2026-10-08 |
| Run profiles' scripts | Stopped one that never ended and one that ate memory, and ran on | 2026-10-08 |

The one that nearly misled us was the module. It built and loaded, and then the sim refused its calls, because we'd typed the sim's definitions in by hand and got the size of one wrong. Now both sides generate them from Microsoft's own files at each build, with a tool called bindgen. [What a Rust module for the sim needs](../findings/what-does-a-rust-module-for-the-sim-need.md) has that and the other traps.

## What it was chosen over

**TypeScript for everything.** Until then, everything we knew about talking to the sim came from JavaScript tests, through a library that does the work of `SimConnect.dll` itself. The programs would have run on Node, which runs JavaScript outside a browser, or on Electron, which brings a browser along:

- Node can't show a tray icon by itself, and Electron took 39.7 MB for one, against Rust's 1.0 MB.
- Node's own way to run someone else's script has no memory limit. A script that ran out of memory took the whole program with it. [Why profiles' scripts run in QuickJS-ng](why-do-profiles-scripts-run-in-quickjs-ng.md) has the comparison.
- Windows' sound would still have needed code in another language, and so would the module.

**C#.** We measured it only as a tray icon. Compiled ahead of time it took 1.6 MB, close to Rust. The usual way, with its runtime packed in, took 5.1 MB, and 107.7 MB on disk. Nothing we measured rules it out for the programs on the PC. We never tried it for the module, which Rust has a tool for, cargo-msfs.

**C++** is what Microsoft's own tools expect a module in. We have no record of weighing it for the rest.

For the screens, the scripts, and the servers there was nothing to compare. The sim's browser, the one in Windows, and Cloudflare, which runs the servers we write, all run JavaScript, and TypeScript is JavaScript with its types checked.

[Why the tray app is built with Tauri](why-is-the-tray-app-built-with-tauri.md) has the measurements of each tray icon and window.

## What each program is written in

| | Language | Built with |
| --- | --- | --- |
| The core, which runs the session on each PC | Rust | [tokio](why-does-the-core-run-on-tokio.md), for everything that waits |
| The core helper, for keys, the mouse, and sound | Rust | Windows' own interfaces |
| The tray app | Rust, with TypeScript for its window | [Tauri](why-is-the-tray-app-built-with-tauri.md), and React |
| Our module in the sim | Rust | cargo-msfs |
| The EFB app and the banner, in the sim | TypeScript | [React and a kit of our own](why-do-our-screens-draw-with-react-and-a-kit-of-our-own.md), [compiled for the sim's older browser](why-is-our-code-in-the-sim-compiled-to-es2017.md) |
| Our scripts in the sim's menu and the cockpit's panels | TypeScript | No framework |
| Scripts in profiles | JavaScript, checked with TypeScript | [QuickJS-ng](why-do-profiles-scripts-run-in-quickjs-ng.md), inside the core |
| The VS Code extension for writing profiles | TypeScript, with [its language server in Rust](why-is-the-profile-extension-a-thin-client-of-a-language-server-in-rust.md) | |
| The MCP server, for AI tools, and its launcher | Rust | |
| The backend and the submission bot, our servers | TypeScript | Cloudflare Workers, with its database D1 |
| The docs site | TypeScript | Next.js, with Fumadocs |
| What builds and checks all this | TypeScript, run by Node, and a few tools in Rust | |

The relay, which carries a session between two PCs that can't connect directly, is [someone else's program, as it is](why-do-our-relays-run-iroh-relay-unmodified.md). It's in Rust too.

## What it costs

- **Two languages.** The messages between them are defined once, in Rust, and [the TypeScript types are generated from that](../how-it-works/how-are-our-messages-defined.md).
- **More to install before a first build:** Visual Studio's C++ build tools, whose linker Rust uses, and LLVM, for bindgen. [How Dual Input is built](../how-it-works/how-is-dual-input-built.md) lists it all. We tried doing without Visual Studio, and the build failed with the tools Rust brings itself. A full install of MinGW, another set of such tools, is untried.
- **The module depends on cargo-msfs,** an open-source tool from Navigraph.

## Evidence

All in `experiments/areas/architecture/results/`:

- `p01-tray-runtimes-2026-10-08-17-12-53.txt`: the tray icons.
- `p02-rust-helper-2026-10-08-17-14-54.txt`: sound and keys.
- `p03-rust-module-2026-10-08-18-04-12.txt`: the module, once it worked.
- `p04-embedded-engine-2026-10-08-20-01-09.txt` and `-20-03-54.txt`: running scripts.
- `p06-rust-simconnect-2026-10-08-19-39-04.txt` and `p08-flight-2026-10-09-17-12-31.txt`: talking to the sim, at the menu and in the flight.

## History

- 2026-11-01: The EFB app was to draw with the sim's own framework. The tray app's window already drew with React, and now every screen does.
- 2026-10-18: A small program apart from the tray app was to run from login and start the core. It was to be in Rust too, and [the tray app took over its jobs](why-does-one-program-run-from-login.md).
- 2026-10-17: TypeScript was also to be the language of plugins, code for one aircraft. [We took them out of the first version](why-does-v1-build-no-plugins.md).
