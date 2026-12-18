---
title: What does each PC keep of its recordings?
about: [architecture/recording]
date: 2026-10-31
code: [src/platform/recording/src/lib.rs, src/apps/core/src/data_folder.rs, src/engines/messages/src/recording.rs]
---

Its newest runs, each kept whole, within 1 GB for all of them together. A run is one start of the core, the Dual Input program on each pilot's PC, to its exit, and each run leaves a folder in the data folder's `recordings\` holding its recording, `inputs.zst`, and its log, `log.txt` ([what a recording holds](what-does-a-recording-hold.md); [where the core keeps its files](where-does-the-core-keep-its-files.md)). The recording crate, `src/platform/recording`, keeps them.

## Whole runs, oldest first

A run is kept or deleted whole, never cut down, since a replay has to start at the run's first input ([how a recording is replayed](how-is-a-recording-replayed.md)).

When the core starts, the recording crate lists `recordings\`, with each folder's size, through a job, and deletes the oldest runs while all of them together pass 1 GB (`KEEP` and `oldest_past` in `lib.rs`). The run in progress counts toward the 1 GB but is never deleted, so a single run bigger than 1 GB stays while it's the newest, and goes at the next start. Each run deleted this way gets a line in the new run's log, with its name and its size. Nothing is deleted while the core runs, unless the pilot deletes a run.

Only folders named as runs are listed, kept, or deleted (`is_run`): a name like `2026-10-20_14-02-11`, with `-2` and on after it for a second run in the same second. Anything else in `recordings\`, such as a zip a pilot made of a run to send us, is left alone, since it would otherwise sort after the run it holds and pass for the run in progress.

## Which run is in progress

Of the folders named as runs, the newest by name is the one in progress. The core's edge creates the run's folder before the loop starts, named by the run's start in UTC (`run_folder` in `src/apps/core/src/data_folder.rs`), so the newest folder is this run's.

That's a guess from names, and it can be wrong: on a PC whose clock was set back between two runs, an older run's folder sorts last, and the crate takes that one as in progress. So the edge also opens a run's two files so that other programs may read and write them but not delete them (`create_run_file`). A delete that reaches the real run in progress then fails while the core still writes it, rather than taking its recording and log from under it.

## What the apps see

The crate's slice, `recording`, lists the runs oldest first, by their folders' names with their sizes, and marks the run in progress. The run in progress's size is read again every 10s, by listing that folder alone, so it's at most 10s old; any other run's size is as the crate last listed it. A run grows about 1 MB a minute at a session's budget, and the apps show whole megabytes, so a slower read would show no less.

The slice also says why the run in progress stopped recording, if it did while the core went on running: `no-space`, when the data folder's drive has under 1 GB free, or `failed-write`, when a write to the recording failed. The writer tells the crate through an input of its own once it has stopped, so no recording ever holds that input.

Its commands, each named in `src/engines/messages/src/recording.rs`:

| Command | Does |
| --- | --- |
| `recording.delete` | Deletes a run, given its name, through a job, and lists `recordings\` again. It refuses the run in progress, and any name that isn't in the crate's own listing, so a client can't name a file outside `recordings\` |
| `recording.open-folder` | Opens a run's folder in Explorer, through a job, the run in progress's too. It takes only a name from the crate's listing, as the delete does |
| `recording.mark` | Marks the moment: the recording holds the command as an input at that moment, and the run's log gets the line `the pilot marked the moment` |

No app sends `recording.mark` today. It was made for a button in the EFB app, which was dropped on 2026-10-31, and the command stays for a later button; only the bench's recording scenario sends it (`tools/bench/scenarios/recording.ts`). Every input is recorded with its time, so a pilot's rough time finds the moment without a mark.

The EFB app's Settings tab lists the runs, newest first, with their sizes and their total against the 1 GB, opens a run's folder for a report, deletes any run but the one in progress, and says when a recording stopped. How the EFB app shows it waits for the EFB app's own notes. [Send a bug report](https://docs.dualinput.app/send-a-bug-report) tells a pilot how to find a run and send it.

## What 1 GB holds

At a session's budget of 60 MB an hour, 1 GB holds about 17 hours of busy sessions (arithmetic), and a real flight with friends recorded 38 to 50 MB an hour ([how big a recording is](../findings/how-big-is-a-recording.md)). A run with no session is budgeted under 0.5 MB an hour, so a sim run without Dual Input in use never crowds a session out.

What this leaves out is a run we asked a pilot for: once they've recorded about 1 GB more since, about 17 hours of busy sessions, it's gone at the next start, since the oldest go first. A pilot who sends a report soon after the flight is safe. Nor does the slice list a run's sessions by aircraft or crew, which the uploads after v1 would bring ([pilots upload their part of a bug report](../items/pilots-upload-their-part-of-a-bug-report.md)).

## Why there's one rule

Each PC keeps whole runs within 1 GB, and nothing else: no setting chooses a full or a minimal recording, since every run records every input ([why every input](../decisions/why-does-a-recording-keep-every-input.md)), and no index of a run's sessions is written in v1. We settled the rule on 2026-10-23.

## History

- 2026-10-31: The EFB app was to have a button that sent `recording.mark`. The button was dropped, and the command has no sender.
- 2026-10-23: The crate was never to delete the newest run that had held a session, beside the run in progress. We reduced it to the one rule above, with nothing kept apart for runs with or without a session.
