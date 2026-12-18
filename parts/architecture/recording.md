---
name: Recording
also: [replay, run, inputs.zst, log.txt, checkpoint, outputs' hash, zstd, recording-format, bug report, replay.ts]
date: 2026-12-18
code: [src/platform/recording/, src/engines/recording-format/, src/apps/core/src/recording/, tools/replay.ts]
---

Every run of the core records every input it takes in, from its start to its end, so that we can replay the run on our own PC and watch the core make the same decisions again. That's how a pilot's bug report reproduces a bug: the pilot sends us the run's folder, with its log and its recording, and a replay names the second where the core first did something else.

Each PC keeps its newest runs, up to 1 GB, in the core's data folder. A replay runs the same build of the [core](core.md) on the recorded inputs, with nothing outside it: no sim, no crew, and no app.

## Start here

- [What does a recording hold?](../../notes/how-it-works/what-does-a-recording-hold.md)
- [How is a recording replayed?](../../notes/how-it-works/how-is-a-recording-replayed.md)
- [Why does a recording keep every input?](../../notes/decisions/why-does-a-recording-keep-every-input.md)
- [Why does a pilot send a bug report by hand?](../../notes/decisions/why-does-a-pilot-send-a-bug-report-by-hand.md)
