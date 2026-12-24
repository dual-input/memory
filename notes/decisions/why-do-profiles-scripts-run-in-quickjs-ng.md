---
title: Why do profiles' scripts run in QuickJS-ng?
about: [profiles/sandbox]
date: 2026-10-12
rests_on: []
code: [src/engines/sandbox/src/lib.rs, src/engines/sandbox/Cargo.toml]
---

Because of the three engines we tried, it was the one that held both limits, on memory and time, as built, with the program around it running on, and it was the smallest. A profile's scripts, such as its [write functions](../how-it-works/how-does-a-write-function-run.md), run in the [sandbox](../../parts/profiles/sandbox.md), a JavaScript engine inside Dual Input's core, the program on each pilot's PC, which is written in Rust. We compared three engines by how each held a limit of 64 MB of memory and of 100ms a call: V8 and QuickJS-ng, each embedded in a Rust program, QuickJS-ng, a small engine written in C, through rquickjs, the Rust crate that embeds it; and Node's `vm` module, in Node itself, as a baseline. We chose QuickJS-ng on 2026-10-08, the day we measured them, and set its limits on 2026-10-11 and 2026-10-12.

The limits are for bugs, a loop that never ends or an allocation that never stops growing, not for bad actors. What a script can reach already stops those: it has no files, no network, and no clock ([what JavaScript does a write function get?](../how-it-works/what-javascript-does-a-write-function-get.md)). Without the limits, one endless loop would stop every write from that profile, since the core runs everything on one loop, and a runaway allocation could run the PC short of memory, with the sim the likeliest thing to crash. So the engine had to stop a runaway script and leave the core running, and that's what we measured.

## What we measured

We ran each engine twice on our development machine on 2026-10-08, in a host doing nothing else, with V8 15.2, Node 22.23.1, and QuickJS-ng 0.16.2:

- **V8,** through the `v8` crate. Its process died at its 1 GB cap on an endless allocation unless TurboFan, its optimizing compiler, was off, and then it stopped the allocation in 50ms. Whether TurboFan itself is the cause, rather than another of V8's compilers, is unverified. Its heap limit doesn't count ArrayBuffers unless the host gives it an allocator that counts them. An idle runtime held 3.4 MB.
- **Node's `vm` module.** It has no memory limit of its own: under `--max-old-space-size=64`, an endless allocation ended the whole process. A worker thread with `resourceLimits` ended alone, but in one of two runs the 10 frames after it didn't match their checksums.
- **QuickJS-ng, through rquickjs.** It stopped a runaway allocation at the 64 MB limit in 88ms, and an endless loop at the 100ms limit, with the host running on both times. An idle runtime held 0.9 MB, and 100 write functions ran in 75µs a frame.

Speed didn't decide it: the same 100 write functions took 81µs a frame in V8 and 82µs in Node. Nor did the time limit or endless recursion. All three engines stopped an endless loop within 100ms to 114ms, and ended the recursion with an error that the host ran on from.

Those figures come from a host doing nothing else, not from a core at work, and with made-up write functions, not a real profile's. Other builds were running on the PC, so the averages say more than the slowest frames. The two runs' reports are `p04-embedded-engine-2026-10-08-20-01-09.txt` and `p04-embedded-engine-2026-10-08-20-03-54.txt`, in `experiments/areas/architecture/results/`.

## What came of it

The sandbox is one QuickJS-ng runtime for each loaded profile, through rquickjs 0.14.0, pinned exactly in `src/engines/sandbox/Cargo.toml`. The 64 MB stayed as the memory limit. The time limit no longer reads the clock: it counts QuickJS-ng's own checks, set to about 100ms on our development PC ([why does the sandbox's time limit count work, not the clock?](why-does-the-sandboxs-time-limit-count-work-not-the-clock.md)). Every limit, and what a script meets at each, is in [what limits does the sandbox hold a script to?](../how-it-works/what-limits-does-the-sandbox-hold-a-script-to.md)

The profile builder runs TypeScript's compiler in QuickJS-ng too, through the same rquickjs, in a runtime of its own ([why does the builder run TypeScript 6.0.3 inside QuickJS-ng?](why-does-the-builder-run-typescript-6-inside-quickjs-ng.md)).
