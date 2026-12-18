---
title: Why does the writer keep one zstd frame, flushed each second?
about: [architecture/recording]
date: 2026-10-23
rests_on: [how-big-is-a-recording]
code: [src/apps/core/src/recording/writer.rs, src/engines/recording-format/src/lib.rs, src/platform/recording/src/lib.rs]
---

So that a core that's killed loses at most its last second of recording, while zstd still finds what repeats from one second to the next. The writer is the thread of the core, the Dual Input program on each pilot's PC, that writes the run's recording to disk ([what a recording holds](../how-it-works/what-does-a-recording-hold.md)). It keeps one zstd frame open for the whole run and flushes it each second. A flush ends zstd's current block, so everything written before it decompresses without what comes after.

One frame matters for size. Ground vehicles, which the core polls every 500ms and which barely change between polls, shrank 5.4 times more as one frame than with a frame each second, since a frame that ends each second compresses that second alone. In p10's capture of a busy flight, one frame flushed each second came to 42.6 MB an hour ([how big a recording is](../findings/how-big-is-a-recording.md)).

We decided this on 2026-10-23.

## What it was chosen over

**A frame ended each second,** which the first design had. It lost nothing more to a kill, but came to 66.7 MB an hour on the same capture, 1.57 times bigger.

## What a killed core leaves

- **Cut between two flushes,** as a killed core's file is, the recording reads back every input flushed before the cut, and the reader says the file was truncated. On 2026-10-23 a file cut midway read back all 166,306 inputs flushed before the cut, both through the encoding alone and through the writer as built.
- **Stage 3's bench killed a core** on 2026-10-20: of 300 numbered lines it sent 10ms apart, the recording held the first 259, losing those of the last 637ms, and replayed to its last whole frame, since the writer then still ended a frame each second. On 2026-10-23, with the writer as built, stage 8's bench killed a core again, and its recording replayed to its last flush.
- **A panic** waits up to 500ms for the writer to flush everything it was sent before the core ends, the input that panicked included ([why a panic ends the core](why-does-a-panic-end-the-core.md)).

`stops_at_the_last_flush_of_a_cut_file` in `src/engines/recording-format/src/lib.rs` holds the encoding to this, and the bench's killed core holds the built core to it.

## On a thread of its own

The writer runs on a thread of its own, so the loop never waits on the disk ([what threads the core runs](../how-it-works/what-threads-does-the-core-run.md)). The loop sends it each record, and whenever it holds records not yet flushed, it flushes them a second after its last flush. Its budget is under 0.5% of one CPU core.

## When it stops

At each flush, the writer checks how much the data folder's drive has free, and stops the recording when it's under 1 GB (`FLOOR` in `writer.rs`), ending the frame so the file reads whole. Filling the pilot's system drive mid-flight would stall more than Dual Input. It stops the same way when a write fails, since a pilot's session matters more than its recording. Either way, the rest of the core runs on.

Once it has stopped, it tells the recording crate why, `no-space` or `failed-write`, through an input of its own, and the EFB app's Settings tab says the recording stopped. Since the writer has stopped before that input reaches the queue, no recording holds it, and a replay ends before the stop.

## History

- 2026-10-23: The writer ended a zstd frame each second, and nothing stopped it on a drive running out of space.
