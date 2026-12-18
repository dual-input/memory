---
title: Does the C runtime's math give the same bits on every PC?
about: [architecture/core]
date: 2026-10-15
evidence: measured
seen_on: [Windows 11 Pro 10.0.26200, ucrtbase.dll 10.0.26100.9444]
---

No. The C runtime, the library of basic functions every Windows program built with Microsoft's tools calls, changes the last bits of its math with two things: its FMA3 switch, and its version. FMA3 is a CPU instruction set that computes a multiply and an add in one step, and the runtime uses it, when the switch is on, for faster math whose results differ slightly. That matters to the core, since a recording of a run has to replay to the same results on our PC ([how a recording is replayed](../how-it-works/how-is-a-recording-replayed.md)), so the core keeps its math to one copy of the runtime with FMA3 off ([why](../decisions/why-does-the-core-link-its-own-c-runtime-with-fma3-off.md)).

## Both of the core's kinds of math call it

- **Rust's `f64` functions:** a release build that calls `sin`, `cos`, `tan`, `exp`, `ln`, `powf`, and `atan2` imports `sin`, `cos`, `tan`, `exp`, `log`, `pow`, and `atan2` from `api-ms-win-crt-math-l1-1-0.dll`, the Universal C Runtime's math, by `dumpbin /imports`.
- **QuickJS-ng's `Math`,** the JavaScript engine that runs a profile's scripts in the core: `Math.sin` calls C's `sin` (read in rquickjs-sys 0.14.0, `quickjs/quickjs.c`, `js_math_sin`).

## The FMA3 switch

The runtime turns FMA3 on at startup on a CPU that has it: `_get_FMA3_enable()` returned 1 at the start, and `_set_FMA3_enable(0)` turned it off.

Over 200,000 values, each through `sin`, `cos`, `tan`, `exp`, `log`, `pow`, and `atan2`, 9,536 of the 1,400,000 results differed between FMA3 on and off, about 0.7% (arithmetic). They differed alike in Rust and in QuickJS-ng, whose results matched each other bit for bit with FMA3 on and with it off. Turning it back on gave the first results again.

Microsoft documents that the x64 runtime picks its FMA3 math by CPU, and that "Differences may also be observable between computers" ([`_set_FMA3_enable`](https://learn.microsoft.com/en-us/cpp/c-runtime-library/reference/get-fma3-enable-set-fma3-enable)).

## The runtime's version

A program can link the runtime in, from the Windows SDK's static library, instead of calling the DLL that comes with Windows, `ucrtbase.dll`. Built that way, the probe imported no C runtime DLL, and its FMA3 switch worked the same, with 9,810 of the 1,400,000 results differing between on and off.

With FMA3 off, the two copies still gave different bits. Rust's results hashed to `18529f0357777f4a` through the DLL, and to `87856d1dc5f95859` linked in.

Shipping our own copy of the DLL beside the core wouldn't pin its version. Microsoft documents that "On Windows 10 or Windows 11, the centrally deployed version matches the version of the operating system", and that the copy in the system directory "is always used, even if an application includes an application-local copy" ([Universal CRT deployment](https://learn.microsoft.com/en-us/cpp/windows/universal-crt-deployment)). So through the DLL, the core's math would follow each pilot's Windows.

## How it was measured

p01, a probe we ran on our development machine on 2026-10-15, with Rust 1.95.0, rquickjs 0.14.0, and the Windows SDK 10.0.22621.0. Its last two runs held the FMA3 switch, and the last the runtime linked in too.

Whether two CPUs give the same bits with FMA3 off is another question: [does a recording replay on a PC with another CPU?](does-a-recording-replay-on-a-pc-with-another-cpu.md)

## Evidence

- p01: `experiments/areas/core/p01-edge.mjs`, with its Rust programs in `experiments/areas/core/edge/`.
- Its results: `experiments/areas/core/results/p01-edge-2026-10-15-17-59-07.txt` and `experiments/areas/core/results/p01-edge-2026-10-15-18-03-34.txt`.
