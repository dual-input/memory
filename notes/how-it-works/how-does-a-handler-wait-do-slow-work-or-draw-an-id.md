---
title: How does a handler wait, do slow work, or draw an ID?
about: [architecture/core]
date: 2026-10-23
code: [src/platform/kernel/src/edge.rs, src/platform/kernel/src/run.rs, src/apps/core/src/edges/jobs.rs, src/apps/core/src/edges/timer.rs, src/apps/core/src/run.rs]
---

It asks the kernel: for a timer, whose firing comes back later as an input; for a job, which the core's edge runs off the loop and whose result comes back as an input; or for an ID or random bytes, which the kernel draws from a generator the core's first input seeds. A handler is the code a unit of Dual Input's core runs for an input, on the core's one loop, and it never waits, reads a clock, or draws a random number itself ([the loop's rules](../decisions/why-does-the-core-run-everything-on-one-loop.md)). What else a handler gets is in [what the kernel gives a handler](what-does-the-kernel-give-a-units-handler.md).

## Timers

`cx.timer(after, f)` sets a timer due at the stamp of the input being handled plus `after`, and hands back its handle at once. The kernel puts out the timer as an output, and the timer thread, at the core's edge, pushes its firing into the queue when it's due, as an input that calls `f` ([why a thread of its own](../decisions/why-do-the-cores-timers-run-on-a-thread-of-their-own.md)). Since a timer's deadline comes from a stamp, a replay, which runs no timers and takes each firing from the recording, sees the same deadlines.

`f` has to be a handler of the unit that sets the timer, and the kernel panics if it isn't.

## Jobs

`cx.job(job, f)` starts work at the edge, and its result, or its error as text, comes back as an input that calls `f`. A fetch runs as a task on tokio, and every other job on tokio's blocking pool ([the threads](what-threads-does-the-core-run.md)). The kinds of work are `Work` in `src/platform/kernel/src/edge.rs`, which `src/apps/core/src/edges/jobs.rs` carries out:

| Work | What it does |
| --- | --- |
| `Read` | Reads a whole file |
| `Write` | Writes a whole file to a file beside it, named for the job, and renames that over it, so a crash never leaves it half written |
| `List` | Lists a folder's entries, sorted by name, each with its size, a folder's being the total of every file in it, and when it last changed. A missing folder lists nothing |
| `Delete` | Deletes a file, or a folder and everything in it |
| `Find` | Finds the folders a given depth under each root that hold a given path |
| `Gather` | Reads the files an engine's function names, then the files it names once it has those, up to 32 rounds, as avatars reads an aircraft's `aircraft.cfg`, the model files it names, and on to their buffers |
| `Bytes` | Hands bytes the loop already holds to an engine's function, so work that would take a handler past its 1ms runs off the loop, as authoring's read of a bundle a client sent does |
| `Fetch` | Fetches a URL over HTTPS, through reqwest 0.13 with rustls, which iroh already brings into the core. The result is the answer's status, the headers the request asked to keep, and its body, whatever the status. No answer within 30s is the job's error |
| `InviteCode` | Reads the clipboard, and hands up the invite code it holds, if it holds one, and nothing else of it |
| `CopyText` | Puts text on the clipboard |
| `Username` | Reads the Windows account's name, which first-time setup offers as a display name |
| `OpenFolder` | Opens a folder in Explorer |
| `OpenLink` | Opens a link in the program it's for, if the pilot has that program, and otherwise another link in their browser |

A path is in the core's data folder, unless it's absolute or starts with `%APPDATA%` or `%LOCALAPPDATA%`. The pool runs several jobs at once, so a unit that writes one path again waits for the first write's result, or the two can land in either order.

A job can also run an engine's work on what it read, through `then`, a pure function the edge runs on the job's bytes, as the profile loader's job reads, parses, and checks a profile's bundle. A replay never runs it, since the recording holds the job's result, and it stays out of the outputs' hash. What a job hands up is all a recording keeps of it, so the clipboard's job hands up only an invite code and a fetch only the headers it asked for ([what stays out](what-stays-out-of-a-log-and-a-recording.md)).

A timer or a job canceled after its input was queued still comes up, and the kernel drops it.

## Handles

Every handle, for a timer, a job, or a call that waits for an answer, such as one of the sim's (`cx.handle()`), comes from one counter on the loop, and names the unit that drew it, whose handler gets its answer. Since the core records every input, a replay hands out the same ones, and no unit can be left out of a recording without shifting every other unit's handles ([why every input](../decisions/why-does-a-recording-keep-every-input.md)). We decided on 2026-10-23 that the handles and the IDs go whole this way, rather than each unit drawing its own.

## IDs and random bytes

`cx.new_id()` draws a version 4 UUID, and `cx.random_bytes()` any number of random bytes, each from the kernel's one ChaCha20 generator. Its key is the core's seed: 256 random bits the edge draws from Windows, through `BCryptGenRandom`, and puts in the core's first input (`seed` in `src/apps/core/src/run.rs`). So a replay, which takes the first input from the recording, draws the same IDs, and nobody without the recording can predict them. The session's ID is drawn this way, and so is the 32-byte key the network's endpoint signs with ([the network on the loop](../decisions/why-does-the-network-decide-on-the-loop.md)). A handler that draws before the first input has come panics.

- **The generator** is chacha20's `ChaCha20Rng`, which the kernel's `Cargo.toml` asks for at 0.10.2, with only the crate's `rng` feature. Its dependencies reach nothing that draws from the operating system, so a replay can always draw again what the run drew. rand_chacha gives the same generator, but rand builds its own default generator on chacha20, so chacha20 is the one the rand project relies on.
- **The UUIDs** come from uuid's `Builder::from_random_bytes`, which sets the version and variant on 16 bytes from the generator. The kernel takes uuid 1.28.0 with its default features, which leave out `v4`, the feature that would draw from the operating system through `getrandom`. The map check, `tools/map-check.ts`, fails any crate on the loop that reaches `getrandom`.
