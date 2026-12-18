---
title: What does a recording hold?
about: [architecture/recording]
date: 2026-10-23
code: [src/engines/recording-format/src/lib.rs, src/apps/core/src/recording/writer.rs, src/apps/core/src/run.rs, src/apps/core/src/data_folder.rs, src/platform/kernel/src/run.rs]
---

Every input the core took in during one run, from its very first, in the order it took them, with a check of what it had put out once a second. The core is the Dual Input program on each pilot's PC, and a run is one start of it to its exit. A replay feeds those inputs to the same build again and compares what it puts out ([how a recording is replayed](how-is-a-recording-replayed.md)).

## Where it is

Each run writes a folder of its own in the data folder's `recordings\` ([where the core keeps its files](where-does-the-core-keep-its-files.md)), named by the run's start in UTC, such as `2026-10-20_14-02-11`. A second run that starts in the same second gets `-2` after the name, a third `-3`, and so on (`run_folder` in `src/apps/core/src/data_folder.rs`). The folder holds two files:

- **`inputs.zst`,** the recording.
- **`log.txt`,** the run's log ([what the core's log holds](what-does-the-cores-log-hold.md)).

The core opens both so that other programs can read them but not delete them while it writes.

## Every input, from the first

The writer records every input of every run, with or without a session, and each one before the loop handles it. A replay has to start where the run did, since everything the core knows builds up from its first input: the seed its random IDs come from, the handles it hands out, what it knows of the sim, and the clients connected to it ([what a handler can draw](how-does-a-handler-wait-do-slow-work-or-draw-an-id.md)). So no unit is partly recorded, and no setting records less ([why every input](../decisions/why-does-a-recording-keep-every-input.md)).

An input is kept as it came in, unparsed: a SimConnect message copied whole, a message from another PC, a WebSocket's text, a frame from the core helper, a timer's firing, or a job's result ([how an input reaches the loop](how-does-an-input-reach-the-cores-loop.md)). Two kinds of input are kept as a result rather than as the work that made it:

- **A loaded profile** is in the recording as the decoded result of the job that read and checked it, so a replay reads no file.
- **A script's stop at its time limit** isn't in it at all. The sandbox that runs a profile's scripts counts QuickJS-ng's interrupt checks rather than reading a clock, so a replay stops the call at the same check by itself.

Because an input is kept as it came, a recording holds the pilot's home folder path wherever the sim names a file there, though the log replaces it.

## The file

`src/engines/recording-format/src/lib.rs` lays it out. Decompressed, it reads:

```text
DualInput recording\n                                              the magic
<n> <n bytes>                                                      the header, in postcard
0 <seq gap> <stamp gap> <source> <n> <n bytes>                     an input
1 <seq, 8 bytes> <hash, 8 bytes>                                   a checkpoint
```

**The magic** lets a replay refuse any other file. `tools/replay.ts` holds the same bytes.

**The header** names the build that made the recording, encoded with postcard, as `Header` has it:

| Field | Holds |
| --- | --- |
| `commit` | The commit the core was built from, as 40 hex digits. It stays first, since `tools/replay.ts` reads it to find the release |
| `uncommitted` | A SHA-256 of the changes not yet committed when it was built, or none |
| `profile` | Cargo's profile, `debug` or `release` |
| `rustc` | What `rustc -V` printed |
| `msvc` | The version of the MSVC tools, which compile QuickJS-ng and link the core |
| `windows_sdk` | The version of the Windows SDK whose C runtime the core links ([why its own](../decisions/why-does-the-core-link-its-own-c-runtime-with-fma3-off.md)) |
| `simconnect_sdk` | The version of the MSFS SDK whose SimConnect headers lay out the sim's messages |
| `cpu` | The PC's CPU, by the name it gives itself |
| `fma3` | Whether that CPU has FMA3 |
| `checkpoint_every_input` | Whether a checkpoint comes before every input, rather than once a second |

It doesn't name the program's bytes, since two builds of one commit needn't match byte for byte.

**An input record** is a kind byte, then its sequence number and its stamp, each as its gap from the input before, the number of the source it came from, and its bytes' length, then the bytes. Each of those numbers is a varint, 7 bits to a byte. That took p10's capture of a busy flight from 45.4 to 42.5 MB an hour with zstd at level 3, against 14 fixed bytes an input ([how big a recording is](../findings/how-big-is-a-recording.md)). Storing each record as its difference from the last of its kind made p10's whole capture only 1.07 times smaller with zstd at level 3, and 1.09 times at level 19, so the inputs go to zstd as they are.

**A checkpoint** is a kind byte, then the sequence number of the input it comes before and the outputs' hash, 8 fixed bytes each. The loop writes one whenever an input's stamp starts a new second since the run's first input, before that input is handled (`live` in `src/apps/core/src/run.rs`). At 17 bytes a second, that's about 61 KB an hour before zstd. Two more rules:

- A recording for the bench can hold a checkpoint before every input instead, which its header says.
- After the input that put out the core's exit, the loop writes one more, as if before an input that never came, so a replay checks the run's last second too.

## The outputs' hash

Each time a unit puts something out, the kernel folds the unit's number, the output's length, and its postcard encoding into a running SHA-256, and a checkpoint holds the first 8 bytes of it (`hash` in `src/platform/kernel/src/run.rs`; [what the kernel gives a handler](what-does-the-kernel-give-a-units-handler.md)). It goes through the sha2 crate, which the message crate's hash already uses.

The hash has to come out the same across Rust releases, since a build of the recording's commit made with another `rustc` still replays it, with a warning. std's `DefaultHasher` "should not be relied upon over releases" ([its documentation](https://doc.rust-lang.org/std/hash/struct.DefaultHasher.html)), so it isn't used. xxh3 or FNV-1a would be faster, but the loop's measured busy share already includes the hashing and stays far under its budget ([does the loop keep up?](../findings/does-the-cores-loop-keep-up-with-a-busy-flight.md)).

## Compressed and written

All of it goes into one zstd frame for the run, at level 3, which the writer flushes each second, so a core that's killed loses at most its last second ([why one frame](../decisions/why-does-the-writer-keep-one-zstd-frame-flushed-each-second.md)). The writer runs on a thread of its own, so the loop never waits on the disk.

## No version of its own

Only the build that wrote a recording replays it, so the layout carries no version number beyond the header's build. A change to the layout needs nothing more than the commit that makes it.

## History

- 2026-10-23: The writer ended a zstd frame each second, which made a busy flight's recording 1.57 times bigger. It now keeps one frame flushed each second.
- 2026-10-21: A recording left out features' high-rate inputs, such as traffic and the flight model, and the header listed the units that were partly recorded. It now holds every input.
