---
title: How does the core start and exit?
about: [architecture/core]
date: 2026-11-11
code: [src/apps/core/src/main.rs, src/apps/core/src/lib.rs, src/apps/core/src/run.rs, src/platform/session/src/joining.rs]
---

The desktop app starts it, and the core decides for itself when to exit. The core is the Dual Input program that runs out of sight on each pilot's PC while the sim does. The desktop app, the tray program that runs from the pilot's login, starts the core whenever the sim starts, and starts it again 2s after any exit other than 0. How the desktop app does that belongs to installing, whose notes come later. Until then it's in decision 050 and in `record/areas/install/01-installing-and-updating.md`, "The sim and the core". The core never starts the desktop app.

The core exits when the session crate tells it to: once the sim has closed and the pilot holds no session, or after the pilot quits. It finishes what it was doing, and exits with 0, which tells the desktop app not to start it again.

## The start

`main` in `src/apps/core/src/main.rs` lists every unit, the core's pieces of logic. `run` in `src/apps/core/src/run.rs` then starts the core in this order:

1. **FMA3 off,** before any thread starts, so the core's math gives the same bits in a run and in its replay ([why](../decisions/why-does-the-core-link-its-own-c-runtime-with-fma3-off.md)).
2. **The data folder's named mutex.** A core that finds another core holding it exits at once, with 0, so two cores started together for one data folder can't both run ([where the core keeps its files](where-does-the-core-keep-its-files.md)).
3. **The run's folder** in `recordings\`, with its `log.txt` opened, the log and the panic hook installed, and a first line naming the build.
4. **The seed:** 256 random bits from Windows, from which every random ID the core draws comes ([how a handler draws an ID](how-does-a-handler-wait-do-slow-work-or-draw-an-id.md)).
5. **The units registered,** on the loop's own thread, since some of their state, such as a profile's script runtimes, can't move between threads.
6. **The start files read:** each file a unit asked for at its start. Today these are the pilot's settings, `settings.json`, the session file, `session.json`, and the profile cache's `profiles\index.json` and `profiles\index.etag`. A missing file counts as none. Any other error reading one stops the start and exits with 1, because a session crate that took a locked session file for none would drop the pilot's session. The desktop app then starts the core again.
7. **The recording's writer,** which writes the recording's header: the build and the PC's CPU ([what a recording holds](what-does-a-recording-hold.md)).
8. **The core's first input:** the seed and the bytes of each start file, pushed into the queue before any other input.
9. **The edge's threads** ([which ones](what-threads-does-the-core-run.md)): the timer thread, tokio's runtime, and the sim's thread, with each source that pushes inputs and each sink that carries out outputs wired up. The WebSocket server binds a port Windows picks. That port goes into the queue as an input, and the port file is written so the programs outside the sim can find the core.
10. **The loop starts,** taking the first input.

A replay starts none of the edge's threads, binds no port, and writes no port file. It reads the first input from the recording ([how a replay runs](how-is-a-recording-replayed.md)).

## When it exits

The session crate puts out the exit in two cases (`check_exit` and `quit` in `src/platform/session/src/joining.rs`):

- **The sim has closed and no session is held,** with no host or join under way. Only a sim that ran and then closed counts, so a core started before the sim waits for it.
- **The pilot quits** ([below](#a-quit)).

Either way, the session crate first says `bye` to every client, so the apps can tell a deliberate exit from a crash. Then:

1. **The loop takes no more inputs.** It records one last checkpoint, so a replay checks the run's last second too.
2. **The edges carry out what was already put out,** within 750ms in all (`GRACE` in `run.rs`). This includes the network's closes to the crew's PCs, which tell them the pilot left ([how](how-does-a-core-tell-a-pilot-who-left-from-a-lost-link.md)). FS Copilot, another developer's shared-cockpit app, whose fork we worked on before Dual Input, gave its goodbye the same 750ms. Its quit had queued the goodbye and then exited before the goodbye was sent, so the other side saw an outage instead (FS Copilot fork, `record/pointer-forwarding/docs/build/log.md`, 2026-09-12).
3. **The port file is deleted,** so no program finds a core that's gone. The timer thread and the sim's thread stop.
4. **The writer ends the recording's frame,** the log's writer writes its last lines, and the process exits with 0.

## A quit

Any client can send the session crate's Quit. The desktop app sends it when the pilot picks Quit anyway, in the window its tray menu's Quit opens, and before an install the pilot asked for. A quit runs as Leave session does: a pilot flying passes control on first, and 1s later the core closes its connections with the code that tells the crew a pilot left, rather than losing the link ([how they tell](how-does-a-core-tell-a-pilot-who-left-from-a-lost-link.md)). Then it says `bye` to every client and exits. With no session held, it says `bye` and exits at once. The desktop app waits up to 3s for that `bye`.

## With no quit

Windows ending the pilot's session, by a shutdown or a logoff, ends the core with no quit, so the crew sees a lost link. Hearing it coming would take `WM_QUERYENDSESSION`, which only a window gets, and the core keeps no window. It would also take a quit that holds Windows' shutdown open. We left that out on 2026-10-23.

A panic ends the core too, with a code other than 0, so the desktop app starts it again ([why a panic ends the core](../decisions/why-does-a-panic-end-the-core.md)).

## How long an exit takes

The budget is 1s from the exit going out to the end of `run`. A test in `src/apps/core/tests/core.rs`, `records_a_run_exits_within_a_second_and_replays_to_every_checkpoint`, holds every build to it. When stage 2 built the loop on 2026-10-20, a debug core running a test's own units exited in 29ms (`experiments/areas/core/results/2026-10-20-stage-2-budgets.txt`). Every run logs its own time, as `exit_took_ms` on its last line, "the core exited".
