---
title: Why does a pilot send a bug report by hand?
about: [architecture/recording]
date: 2026-10-21
rests_on: []
---

Because an upload needs a design of its own, which we kept for after v1, and with nothing uploaded, a recording's size costs only the pilot's disk. In v1, when a pilot reports a problem, we ask for the run's `log.txt` first, and for its recording, `inputs.zst`, only when the log isn't enough, and the pilot sends the run's folder by hand. A run is one start of the core, the Dual Input program on each pilot's PC, to its exit, and its folder holds both files ([what each PC keeps](../how-it-works/what-does-each-pc-keep-of-its-recordings.md)). [Send a bug report](https://docs.dualinput.app/send-a-bug-report) tells a pilot how.

We decided this on 2026-10-21.

## Why the log first

Each unit of the core logs at info each decision a pilot can notice, with its reason: control passing, a value applied or refused, a link lost, each step of a catch-up ([what the core's log holds](../how-it-works/what-does-the-cores-log-hold.md)). So the log is meant to tell the story alone.

When it doesn't, the recording still holds everything. A recording replays at any log level, even on a build of the same commit with log lines added afterward, since a log line is no output and isn't in the hash a replay checks ([how a recording is replayed](../how-it-works/how-is-a-recording-replayed.md)). So nothing has to be logged in advance for a later look: a log can be read first, and the recording replayed with more lines only when needed.

## Why by hand

An upload would take its own design: what a pilot picks to send, how the backend tells a crew member from a stranger, where the files are kept and for how long, and how we fetch them. We kept one for after v1 ([pilots upload their part of a bug report](../items/pilots-upload-their-part-of-a-bug-report.md)), so v1 has none of it to build or keep up.

With nothing uploaded, a recording's size matters only on the pilot's disk, which the 1 GB each PC keeps bounds. That's what let every run record every input, at 38 to 50 MB an hour in a real flight ([why every input](why-does-a-recording-keep-every-input.md); [how big a recording is](../findings/how-big-is-a-recording.md)).

## History

- 2026-10-21: v1 was to upload each pilot's part of a report to our backend, signed with the key they held in that session. We moved the upload after v1, and the pilot sends the run's folder by hand.
