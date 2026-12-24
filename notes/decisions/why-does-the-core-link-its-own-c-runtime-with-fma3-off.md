---
title: Why does the core link its own C runtime, with FMA3 off?
about: [architecture/core]
date: 2026-10-15
rests_on: [does-the-c-runtimes-math-give-the-same-bits-on-every-pc, does-a-recording-replay-on-a-pc-with-another-cpu]
code: [src/apps/core/src/cpu.rs, src/apps/core/src/lib.rs, src/apps/core/build.rs, .cargo/config.toml]
---

So that a replay on our PC computes what the run computed on the pilot's. The C runtime is the library whose functions do the core's math, both Rust's and that of QuickJS-ng, the engine that runs profiles' scripts. Its results change with its version and with its FMA3 switch, which the runtime turns on by itself on a CPU that can do it ([what we measured](../findings/does-the-c-runtimes-math-give-the-same-bits-on-every-pc.md)). A replay that computes a different last bit can make a different decision later, and then no longer shows the run it was meant to ([how a recording is replayed](../how-it-works/how-is-a-recording-replayed.md)).

So the core does two things:

- **It links the C runtime statically,** which puts the math inside our program, where its version is the build's, not that of the copy each pilot's Windows comes with.
- **It turns FMA3 off,** with `_set_FMA3_enable(0)`, before it starts any thread, in a run and in a replay alike. It's the first thing `run` does in `src/apps/core`, and `replay` does it once it has read the recording's header, before it starts the loop's thread. One switch reaches Rust's math and QuickJS-ng's both, since both call the runtime.

We decided this on 2026-10-15, while designing the core's loop and edge.

## What it was chosen over

- **The runtime's DLL, `ucrtbase.dll`.** Its version follows each pilot's Windows, and with FMA3 off it still gave other bits than the linked-in copy.
- **A copy of `ucrtbase.dll` shipped beside the core.** Windows ignores it and loads its own.
- **A math library written in Rust.** It wouldn't reach QuickJS-ng's `Math`, which calls the C runtime directly.
- **Link options from a build script,** as Tauri and the `static_vcruntime` crate do it. They link in only part of the runtime, and leave the math to Windows' DLL. C code such as QuickJS-ng's would also be compiled for the other kind of runtime, since its compiler goes by the flag (read in static_vcruntime 3.0.0, tauri-build 2.7.1, and cc 1.8.0).

## How it's held

- **One entry in the workspace's `.cargo/config.toml`** gives every x86_64 program of ours `+crt-static`, the flag that links the runtime in: the core, the core helper, the tray app's Rust side, and the tools. Tauri, which the tray app is built with, has a setting of its own for this, `staticVCRuntime` in `tauri.conf.json`. It's off, so the one entry decides there too.
- **[Our module in the sim](../findings/what-does-a-rust-module-for-the-sim-need.md) isn't touched by it,** since cargo-msfs, which builds it, sets `RUSTFLAGS` itself. Building the two in turn compiles nothing again, as long as `rust-toolchain.toml` names Rust 1.85 or later. An older one would compile the shared crates again at each switch, going by Cargo's changelog (not tried).
- **A guard in `src/apps/core/src/lib.rs`:** a `compile_error!` stops a build without the flag. Any `RUSTFLAGS`, even an empty one, silently replaces the entry, so the guard is what catches it. `tools/core.test.ts` checks that it does, and a test in `src/apps/core/tests/core.rs` checks that the built core imports no C runtime DLL.
- **The one foreign function the core declares itself,** `_set_FMA3_enable` in `src/apps/core/src/cpu.rs`, since neither windows-sys nor libc has it.
- **The recording's header** names the build's MSVC and Windows SDK versions, which `src/apps/core/build.rs` reads from the linker's library folders, and the PC's CPU and whether it has FMA3. A replay built with another compiler or runtime warns, and so does one on another CPU, since either can change the math.

Because the math is the Windows SDK's that the core was built with, a pilot's recording is replayed on the very program their release shipped, which `tools/replay.ts` fetches ([how a recording is replayed](../how-it-works/how-is-a-recording-replayed.md)).

## What else it does for pilots

A program that takes the runtime from outside needs Microsoft's Visual C++ package on the PC, whose installer asks for an administrator. None of our programs needs it, so [Dual Input installs](../how-it-works/how-does-dual-input-install.md) without it. `SimConnect.dll`, the library from the sim's SDK that we ship with the core, does need it, so the three DLLs it uses are [beside it in each release](../how-it-works/how-is-dual-input-built.md#what-the-release-folder-holds). The SDK has SimConnect as a static library too, but that asks for the same runtime, so linking it in would bring the three DLLs into the core itself. They can look unneeded on a developer's PC: the sim's own program uses the same three, so a PC with the Steam edition has them. Whether one with the Microsoft Store edition does is unverified.

It costs little: a small test program grew by 99 KB (measured 2026-10-18). The other cost is that a fix to the runtime reaches pilots with a release of ours, not with a Windows update.

## What it leaves open

A friend's recording made on another AMD CPU replayed on ours with every checkpoint matching ([does a recording replay on another CPU?](../findings/does-a-recording-replay-on-a-pc-with-another-cpu.md)). An Intel CPU against an AMD one is still untried: [does a recording replay across Intel and AMD CPUs?](../items/does-a-recording-replay-across-intel-and-amd-cpus.md)

## Where to check

`experiments/areas/build/results/2026-10-18-static-c-runtime.txt` has each way of linking the runtime, what Tauri's setting does, and the builds we ran.
