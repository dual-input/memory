---
title: What does a Rust module for the sim need?
about: [architecture/in-the-sim]
date: 2026-11-04
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, MSFS 2024 1.9.18.0]
code: [src/sim-package/wasm-module/build.rs, src/sim-package/wasm-module/Cargo.toml, src/sim-package/wasm-module/wrapper.h, src/sim-package/wasm-module/src/connection.rs, tools/lib/module.ts, tools/setup.ts, experiments/areas/architecture/module/, experiments/areas/architecture/p03-rust-module.mjs, experiments/areas/architecture/p11-workspace.mjs]
---

Declarations made from the SDK's own headers, a SimConnect callback that uses no context pointer, and a build by cargo-msfs, a tool made for this. A module is code that runs inside the sim, compiled to WebAssembly. Dual Input's is written in Rust, where the SDK expects C++, and most of what went wrong on the way failed without an error.

This is about a standalone module, one the sim runs by itself rather than as part of a cockpit's gauge.

## The traps

Each had us looking in the wrong place, or would have.

### SimConnect opens, and then its calls fail

**What it looks like:** the sim runs the module every frame, and `SimConnect_Open` returns `S_OK`. The next call returns `E_FAIL` (−2147467259), `SimConnect_GetLastSentPacketID` gives 0, and no exception arrives. The memory areas the module creates never appear. Our test recorded only the first call that failed.

**Why:** a `HANDLE` is 64 bits wide in a module, though pointers there are 32. We had declared it by hand as a pointer, so half of it was cut off. The SDK's `MSFS_WindowsTypes.h` has `typedef unsigned long long HANDLE`.

**What to do:** generate the declarations from the SDK's headers with bindgen, including `MSFS_WindowsTypes.h` first. A wrong width compiles, loads, and says nothing.

### The module runs but hears nothing

**What it looks like:** the module's own writes arrive, and it runs in every frame. But it never gets what a program writes to it, and no exception arrives.

**Why:** we had passed our buffer as the context of `SimConnect_CallDispatch`, the pointer it's meant to hand on to the callback, and the callback ignored any message without one. Whether the sim passes on an empty pointer, or never makes the call, isn't known.

**What to do:** pass no context, and let the callback collect into a `thread_local`. A module runs on one thread. With that change, it heard 75 writes in 19 seconds.

### The sim refuses to load it

**What it looks like:** the WASM Debug window in the sim's developer mode shows `FAILED` and "The module is not scheduled". The sim compiles no DLL for it in its `WASM\MSFS2024` folder.

**Why:** we had linked the SDK's `MSFS_WasmVersions.a`, as the SDK's own C++ tools do for every module. With Rust's linker, that adds a section named `StackSizesSection` that covers only the library's own three functions. With the section taken out again, the module ran.

**What to do:** leave the library out. Without it, the module ran just the same.

### The build refuses a number conversion

**What it looks like:** cargo-msfs builds the module, then refuses it for an instruction with `trunc_sat` in its name.

**Why:** Rust turns `as` from a float to an integer, as in `x as i32`, into that instruction (Rust 1.95, 2026-11-04).

**What to do:** clamp the value yourself, then convert it with `to_int_unchecked`, as `whole` in `src/features/flight-model/routines/src/pose.rs` does.

### It loads, and never does anything

**What it looks like:** the build gives no error, and none of the module's work happens.

**Why:** a function the sim calls is missing from the module's exports. The sim calls the three that start, run, and end a module only if they're there, and doesn't say when one isn't. We haven't had that one. Without the eight others below, the WASM Debug window shows the same `FAILED` and "The module is not scheduled" as for a module the sim refuses. That happened to the C++ module of fsc-editor, an earlier project of ours, on 2026-08-23.

**What to do:** compare the exports after each build. `missingExports` in `tools/lib/module.ts` has the list: `module_init`, `module_deinit`, and `Update_StandAlone`, and eight more that cargo-msfs adds, most of them for memory.

### Two things that look wrong and aren't

- **"Incoherent build types"** in the WASM Debug window. The sim showed it for our C++ module too, built with the SDK's own tools.
- **0ms in the same window's timing.** It reads that for a standalone module whatever it does, so [we timed ours from inside](how-long-does-our-modules-update-take-with-lead-or-follow.md#how-it-was-timed).

## What the build needs

| What | Details |
| --- | --- |
| cargo-msfs | An open-source tool by Navigraph. We use v1.1.0. Installing it compiles some C++, so the PC needs a C++ compiler |
| The SDK | cargo-msfs can download the newest: for 1.8.1, 622.5 MB that unpack to 1.6 GB, in about 7 minutes. We build against one version, named in `msfs-sdk.txt`, so a tool of ours, `tools/msfs-sdk`, puts that one where cargo-msfs looks, and `build.rs` stops at any other |
| LLVM's libclang | For bindgen, which finds it through `LIBCLANG_PATH` |
| A crate that builds one file | cargo-msfs refuses a crate with more than one output. So the module is a `cdylib` and nothing else, and the code that tests also use is in crates of its own |
| No `RUSTFLAGS` | cargo-msfs passes its linker settings in that variable, and one set on the PC would replace them (read in its code) |

`node tools/setup.ts` installs the first two.

The module sits in the same Cargo workspace as our Windows programs and shares their message types. On 2026-10-15, both built from cold in 5 to 7 seconds each. Building one after the other compiled nothing again, and a library's option that only the Windows side turned on stayed out of the module.

## What was run

- **A test module, 2026-10-08,** through four starts of the sim, at the main menu. In the last, every call worked: it ran 681 times in 5 seconds, and a number written to it was back when we looked, half a second later.
- **Dual Input's own module** has run in the sim since 2026-10-21, on version 1.9.18.0 that day. The missing messages were found and fixed on 2026-10-24, in the Baron 58P.

## What isn't known

- **Whether one package can hold two modules.** When ours did, only the first ran, but the second was the build the sim refused. Trying it with two that work would settle it. Until then, a module gets a package of its own.

## Where to check

- **The handle, the refused build, and the exports:** `p03-rust-module-2026-10-08-17-44-49.txt`, `-17-54-02.txt`, `-17-59-24.txt`, `-18-04-12.txt`, and `p03-build-2026-10-08-18-05-07.txt`, in `experiments/areas/architecture/results/`. We read the WASM Debug window by eye, and no output of it was saved.
- **The workspace:** `p11-workspace-2026-10-15-12-35-57.txt`, beside them.
- **The callback:** in `experiments/areas/core/results/`, `p08-module-freeze-2026-10-24-08-58-01.txt` before the fix and `-09-04-50.txt` with it.
- **The number conversion:** only the comments in `pose.rs` and in `src/features/avatars/routines/src/yoke.rs`. No output was kept.
