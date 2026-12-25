---
title: How big is a recording?
about: [architecture/recording]
date: 2026-11-12
evidence: measured
seen_on: [MSFS 2024 1.9.18.0, Black Square Baron 58P 0.1.1, Dual Input 0.1.0]
code: [src/engines/recording-format/src/lib.rs, src/apps/core/src/recording/writer.rs]
---

About 38 to 50 MB an hour, in a real flight with friends, under the budget of 60 MB an hour. A recording is the file in which the core, the Dual Input program on each pilot's PC, keeps every input of a run, compressed with zstd ([what a recording holds](../how-it-works/what-does-a-recording-hold.md)). Each PC keeps its newest runs up to 1 GB, so the size sets how many hours of flying that is.

The measurements, in the order we made them.

## p10, 2026-10-16

p10 was a probe that recorded every input a flying PC's core would take in. It ran on MSFS 2024 1.9.18.0 in the Black Square Baron 58P, version 0.1.1 of its package, at EGLL with AI traffic on, taxiing and flying around the airport for 600s. There was no session, but it read as a flying PC that also hosts a session's traffic would: AI aircraft within 200km and ground vehicles within 5km every 500ms, with 142 to 153 aircraft and up to 248 ground vehicles around, beside the flight model and the camera every sim frame, at 22.5 to 29.8 fps.

It took in 312,702 inputs: 285 MB an hour raw, 45.4 MB with zstd at level 3, and 40.7 MB at level 19. Traffic's positions were 87% of the raw bytes, and half of the compressed:

| Inputs | A second | Raw, an hour | With zstd at level 3, of the 600s |
| --- | --- | --- | --- |
| AI aircraft | 291.2 | 157.2 MB | 3.61 MB |
| Ground vehicles | 166.8 | 90.0 MB | 0.20 MB |
| Flight model | 26.0 | 20.8 MB | 1.84 MB |
| Camera | 26.0 | 10.3 MB | 0.42 MB |
| Traffic identities | 1.7 | 3.7 MB | 0.01 MB |
| Our WASM module's slot | 4.9 | 1.8 MB | 0.07 MB |
| Profile entries | 4.5 | 1.2 MB | 0.02 MB |

Each kind was compressed apart, and the 14 bytes each input carried for its time, kind, and length take the rest of the 7.57 MB. Written as varints instead, those took the whole to 42.5 MB an hour. Storing each record as its difference from the last of its kind and object made it only 1.07 times smaller at level 3, so the core doesn't.

The flight model and the camera are read every sim frame, so at a higher frame rate they'd take more: at 89 fps, about 3 times what they took here, by arithmetic.

## Stage 3's bench, 2026-10-20

The core's bench played p10's capture six times over, an hour in all, beside made-up inputs at a session's rates, with the link's at about 140 a second. Its recording came to 126.2 MB with zstd. The made-up inputs' bytes are random, which zstd can't shrink, and how much of the 81 MB above p10's 45 MB is theirs is unmeasured, so this is no flight's size ([does the loop keep up?](does-the-cores-loop-keep-up-with-a-busy-flight.md)).

## The writer's frames, 2026-10-23

The same capture through the recording's own encoding, at level 3:

| Written as | MB an hour |
| --- | --- |
| A zstd frame ended each second | 66.7 |
| One frame for the whole run | 42.5 |
| One frame flushed each second, as the core writes it | 42.6 |

A frame that ends each second compresses each second alone, so it loses what repeats from one second to the next. Ground vehicles, polled every 500ms and barely changing, shrank 5.4 times more as one frame, and AI aircraft 1.6 times. That decided the writer's layout ([why one frame](../decisions/why-does-the-writer-keep-one-zstd-frame-flushed-each-second.md)). Once the writer was built, the same capture through it came to 42.6 MB an hour again.

## A flight with friends, 2026-11-11

Dual Input's first flight with friends, each PC on a build of 0.1.0 from before its release, with state sync, flight-model sync, the figures, and pointer sync running, and no traffic or ATC audio. We replayed both recordings the next day:

| Recording | Made on | Run | Size | An hour |
| --- | --- | --- | --- | --- |
| The host's | AMD Ryzen 9 9950X | 2,830s | 39.1 MB | 49.8 MB |
| The joiner's | AMD Ryzen 7 7800X3D | 2,662s | 28.0 MB | 37.9 MB |

The host's held 821,299 inputs and the joiner's 446,841.

A run that joins a session with the aircraft already loaded starts with about 14 MB that doesn't grow with time, so those rates overstate a flight's. The joiner's second run, 158s from a start of Dual Input with the sim in flight through joining the session again, recorded 15.5 MB over 30,006 inputs, about 520 bytes an input, where the first run's averaged 63 bytes. At the first run's rate, those 158s would have taken under 2 MB. What those inputs are is unverified. The likeliest are the aircraft's files that the figures read to build its model, whose result a recording keeps at each load. A count of the recording's inputs by kind would settle it.

## What a session adds

Beyond the sim's inputs, a session adds up to 14.4 MB an hour of ATC audio while it plays, at 32 kbps, already compressed so zstd can't shrink it, and the crew's messages, which the flight above includes but nobody has counted apart. The budget of 60 MB an hour makes room for a busy flight's 42.6 MB and that audio. A run with no session is budgeted under 0.5 MB an hour.

## What reading less would have given

The core could have read less to shrink its recording, which p10's capture let us size by dropping what each leaner read would never have taken in (`p10-lean`):

| Read | MB an hour, zstd |
| --- | --- |
| As p10 read it | 45.4 |
| Traffic only as it changes, with varints, and the flight model and camera at most 20 and 10 times a second | 30.9 |
| Those, and AI aircraft within 50km | 17.3 |
| Those, and traffic once a second | 13.1 |

On its own, reading AI aircraft within 50km, or traffic once a second, takes about a third off, to 31 MB an hour. A radius of 100km saves almost nothing, at 45.1 MB, since nearly all the traffic was within it. Everything but traffic's positions, the flight model, and the camera comes to 0.9 MB an hour.

We didn't take it, since a recording mustn't set what a pilot feels, such as traffic's radius or rate ([why every input](../decisions/why-does-a-recording-keep-every-input.md)).

## Evidence

- p10: `experiments/areas/architecture/results/p10-recording-2026-10-16-13-52-24.txt`, `p10-delta-2026-10-16-13-52-24.txt`, and `p10-lean-2026-10-16-13-52-24.txt`.
- The writer's frames: `experiments/areas/recording/results/2026-10-23-writer-size.txt` and `2026-10-23-writer-size-built.txt`.
- Stage 3: `experiments/areas/core/results/2026-10-20-stage-3-bench.txt`.
- The flight with friends: [the recording log's entry of 2026-11-12](https://github.com/dual-input/dualinput/blob/80360104/record/areas/recording/log.md) in our old record.
