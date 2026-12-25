---
title: Does a recording replay on a PC with another CPU?
about: [architecture/recording]
date: 2026-11-12
evidence: measured
seen_on: [Dual Input 0.1.0, AMD Ryzen 9 9950X and AMD Ryzen 7 7800X3D]
---

Yes, between two AMD CPUs. A recording is the file in which the core, the Dual Input program on each pilot's PC, keeps every input of one run, and a replay feeds those inputs to the core again and checks, once a second of the run, that it puts out the same as it did ([how a recording is replayed](../how-it-works/how-is-a-recording-replayed.md)). A recording made on one AMD CPU replayed on another with every checkpoint matching.

## What we replayed

Both recordings came from Dual Input's first flight with friends, on 2026-11-11, with each PC on a build of 0.1.0 from before its release. We replayed them on our PC, with an AMD Ryzen 7 7800X3D, on 2026-11-12, with a development build of the same tree with one more log line in it:

| Recording | Made on | Inputs | Checkpoints |
| --- | --- | --- | --- |
| The host's | AMD Ryzen 9 9950X | 821,299 | All 2,832 matched, in 67s |
| The joiner's | AMD Ryzen 7 7800X3D | 446,841 | All 2,662 matched |

The host's is the one that crossed CPUs: a 47-minute run from another model of AMD CPU, replayed with every checkpoint matching. The joiner's was made on the same model as ours. How big the two were is in [how big a recording is](how-big-is-a-recording.md).

## Why it mattered

The core's math goes through the C runtime, which it links into itself with FMA3 off, so that a replay computes the same bits the run did ([why the core links its own C runtime with FMA3 off](../decisions/why-does-the-core-link-its-own-c-runtime-with-fma3-off.md)). Until this replay, that had been measured on one CPU only ([does the C runtime's math give the same bits on every PC?](does-the-c-runtimes-math-give-the-same-bits-on-every-pc.md)), and never tried across two.

## What's still open

Both CPUs are AMD's, so a recording from an Intel CPU is still untried: [does a recording replay across Intel and AMD CPUs?](../items/does-a-recording-replay-across-intel-and-amd-cpus.md)

## Evidence

[The recording log's entry of 2026-11-12](https://github.com/dual-input/dualinput/blob/80360104/record/areas/recording/log.md) in our old record, "A friend's recording of a 47-minute flight replayed on our PC, with another CPU, and every checkpoint matched". No raw result of the replay was kept beside it.
