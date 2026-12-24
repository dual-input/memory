---
title: How long does an aircraft's model take to read?
about: [figures/aircraft-model, architecture/core]
date: 2026-11-04
evidence: measured
seen_on: [bksq-aircraft-baronpro 0.1.1, "Bluebird 757-200, version not noted"]
code: [src/engines/aircraft-model/tests/installed.rs, src/platform/kernel/src/run.rs, src/features/avatars/core/src/model.rs]
---

About a quarter of a second for a light aircraft, the Baron 58P, and 4 seconds for an airliner, a 757. That happens in the background. But when the model is ready, taking it in stops the rest of Dual Input for a moment: about 6ms for the 58P, and 137ms for the 757.

Dual Input reads the aircraft's 3D model each time the aircraft's profile loads, so that a [figure](../../parts/figures.md)'s hand can go to the spot its pilot clicked ([the aircraft model](../../parts/figures/aircraft-model.md)). The [core](../../parts/architecture/core.md), its main program, does nearly all its work on one thread, the loop, one thing at a time. Reading the files and building the model runs beside the loop, but the loop has to take the result.

## What was measured

On 2026-11-04, on our development PC, with no sim running, and with the first preset of each aircraft:

| | Baron 58P | Bluebird 757-200 | What we had aimed for |
| --- | --- | --- | --- |
| Triangles | 802,277 | 15,512,386 | |
| The built model | 29.2 MB | 582.9 MB | 60 MB |
| Reading and building it | 0.18s | 4.07s | 2s |
| Stopping the loop | 5.8ms | 136.8ms | 1ms |
| Kept in a recording at each load | 14.0 MB | 238.6 MB | |

An earlier run that day gave 0.28s and 5.6ms for the 58P.

**It grows with the size.** The loop stops for 0.20ms to 0.23ms a megabyte, and a model takes 36 to 38 bytes a triangle, so an aircraft's triangles give a fair guess at both.

## Where the loop's time goes

Nearly all of it is copying, as the earlier run showed for the 58P:

| Step | Time |
| --- | --- |
| The core copies the result as it hands it over | 2.6ms |
| The [recording](../../parts/architecture/recording.md) copies it too | 2.5ms |
| The figures' code takes the model | 0.43ms |

The first step took 25.8ms until that day, when the core still decoded the result a byte at a time. It now copies it whole (`finished` in `src/platform/kernel/src/run.rs`).

**Memory.** Up to three copies exist while the model is handed over, about 1.7 GB for the 757 by arithmetic. One stays for the rest of the flight.

## What we did about it

We accepted the stop as a known limit on 2026-11-04 ([what the figures cost](../how-it-works/what-are-the-figures-known-limits.md#what-they-cost)). Getting under 1ms would mean sharing the bytes between the core, the recording, and the code that takes them, which everything the loop handles goes through.

It matters more once Dual Input reads [cockpits that are attached as separate models](../items/the-figures-cant-reach-in-a-modular-aircrafts-cockpit.md). [The A350's cockpit](how-much-of-the-a350s-model-is-its-cockpit.md) alone would come to about 94 MB.

## Not measured

- Either time with the sim running, when the PC is busier.
- Any aircraft between the two in size. We tried four more that day, the iniBuilds A380 and A350, Synaptic's A220, and the PMDG 777-300ER, and [none gave a model with a cockpit](../how-it-works/what-do-the-figures-do-when-a-pc-cant-read-the-aircrafts-model.md).

## Where to check

`tests/installed.rs` measures the 58P again, on a PC that has it installed:

```sh
cargo test -p aircraft-model --release --test installed -- --ignored --nocapture
```

It gives the build, the sizes, and the last step, but not the two copies, which happen outside the code it tests. The 757's run and the timing of the copies left no result file.
