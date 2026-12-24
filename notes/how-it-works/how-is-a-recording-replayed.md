---
title: How is a recording replayed?
about: [architecture/recording]
date: 2026-10-23
code: [tools/replay.ts, src/apps/core/src/recording/replay.rs, src/apps/core/src/lib.rs]
---

For a pilot's recording, with `node tools/replay.ts <recording>`, which runs it on the very `dualinput-core.exe` that the pilot's release shipped. The core, the Dual Input program on each pilot's PC, then takes the recorded inputs one by one, as it took them in the run, and at each checkpoint compares a hash of what it has put out with the one the run recorded ([what a recording holds](what-does-a-recording-hold.md)). Where the two first differ, it names the second of the run and the inputs that led there.

## Which program replays it

**The release's own core, through `tools/replay.ts`.** The core's math follows the C runtime of the Windows SDK it was built with, which CI's image doesn't pin, so a build of the same commit on our PC could part from the run where the release's own core wouldn't ([why the core links its own C runtime](../decisions/why-does-the-core-link-its-own-c-runtime-with-fma3-off.md)). The tool reads the commit from the recording's header, finds the release whose tag is on that commit with `git ls-remote --tags`, fetches that release's full package from GitHub into `target/replay/<version>/` unless it's there already, and runs its `dualinput-core replay`. It passes `--log <level>` on. A recording made by a development build names a commit no release came from, and the tool says so.

**A build of the header's commit, through `dualinput-core replay <recording> [--log <level>]`,** for logging more than the release did. It runs, and warns of each difference that could part it from the run with no bug behind it (`differences` in `replay.rs`):

- other uncommitted changes than the recording's build had
- another `rustc`, MSVC, or Windows SDK, any of which can change the core's math
- another MSFS SDK, whose SimConnect headers lay out the sim's messages the core reads
- another CPU, or one that differs in having FMA3

A build with uncommitted changes, such as a log line added to investigate, warns and runs, and the checkpoints show the first second its outputs part from the recording's. A log line is no output and isn't in the hash, so lines alone never part it.

**A build of any other commit refuses,** naming the commit to check out and build.

## What a replay runs

A replay runs every unit of the core on the recorded inputs, and nothing outside them:

- It starts none of the edge's threads, so it binds no server and writes no port file.
- It takes a folder named `replay` beside the recording as its data folder, for its lock and its log, so it can run while Dual Input does. A second replay of the same recording at once refuses.
- It takes the seed, the settings, and the session file from the recorded first input, so it reads none of the pilot's files.
- Its queue fills from the file as fast as the loop takes inputs, each output is dropped, and no timer or job runs, since their firings and results are in the file.
- It turns FMA3 off first, as a live run does.

At each checkpoint it compares its hash with the recorded one. At the first that differs, it names that checkpoint and the inputs since the one before it. A recording cut short, as a killed core's is, replays up to its last flush.

A replay logs at info unless given another level, and its log has no cap, since a replay is where we raise the level ([what the core's log holds](what-does-the-cores-log-hold.md)). A panic in any unit replays at the same input, since the writer records each input before the loop handles it ([why a panic ends the core](../decisions/why-does-a-panic-end-the-core.md)).

## What it prints

`replay_file` in `src/apps/core/src/lib.rs` prints one line, and `tools/bench/cores.ts` reads the first form, so the two change together:

| Outcome | Prints | Exits with |
| --- | --- | --- |
| Every checkpoint matched | `replayed 821299 inputs, and all 2832 checkpoints matched`, with `, up to the last flush of a cut recording` for a cut one | 0 |
| A checkpoint differed | `the replay parted from the run at the checkpoint before input <n>, in the run's second <s>: one of inputs <a> to <b> led a unit to put out something else` | 1 |
| It didn't run | `the replay didn't run:` and why, or that it couldn't read the file | 2 |

Each warning comes first, on its own line, as `warning: ...`.

## What one gave

On 2026-11-12 we replayed a friend's 47-minute flight of 2026-11-11, from Dual Input's first flight with friends, on our PC, and every checkpoint of both pilots' recordings matched, the host's among them, made on another CPU than ours ([does a recording replay on another CPU?](../findings/does-a-recording-replay-on-a-pc-with-another-cpu.md)). The build had one log line added, which printed every 10th camera read of both cores. That showed what the run's log hadn't: why a following pilot's figure left its seat, since that pilot's camera read 1m to 3m behind the seat.

On 2026-11-21, the day release 0.1.0 was published, `tools/replay.ts` fetched its full package from GitHub and replayed a 12-second run that the released core had made with no sim. All 11 checkpoints over its 81 inputs matched, up to the last flush of a cut recording.

## How fast

The budget is an hour's recording in under 6 minutes. The host's 2,830s recording from that flight replayed in 67s, and the bench's hour of a busy flight in 17.2s ([does the loop keep up?](../findings/does-the-cores-loop-keep-up-with-a-busy-flight.md)).
