---
title: Does a recording replay across Intel and AMD CPUs?
about: [architecture/recording]
date: 2026-12-18
type: test
status: new
code: [tools/replay.ts, src/apps/core/src/recording/replay.rs]
---

Whether a recording made on a PC with an Intel CPU replays on one with an AMD CPU, and the other way, with every checkpoint matching. A recording keeps every input of one run of the core, the Dual Input program on each pilot's PC, and a replay checks, once a second of the run, that the core puts out the same again ([how a recording is replayed](../how-it-works/how-is-a-recording-replayed.md)). Two AMD CPUs gave the same bits from one build with FMA3 off ([does a recording replay on a PC with another CPU?](../findings/does-a-recording-replay-on-a-pc-with-another-cpu.md)), and nobody has tried Intel.

## What to try

Replay a recording from a crew member's PC with an Intel CPU on ours, with `node tools/replay.ts <recording>`, which runs it on the very core that member's release shipped. Or replay one of ours on an Intel PC. The recording's header names the CPU it was made on, so the replay warns that the CPUs differ before it runs. If every checkpoint matches, the answer is yes for those two CPUs; a checkpoint that differs names the second of the run where the two parted.

It needs no sim, only a recording from the other kind of CPU, which a pilot sends by hand ([send a bug report](https://docs.dualinput.app/send-a-bug-report)).

## What it would mean if one differs

A pilot's recording from an Intel PC could part from its run on our AMD PC with no bug behind it, so a replay that parts would prove nothing. We'd replay such recordings on an Intel PC instead, and look again at how the core keeps its math the same ([why the core links its own C runtime with FMA3 off](../decisions/why-does-the-core-link-its-own-c-runtime-with-fma3-off.md)).
