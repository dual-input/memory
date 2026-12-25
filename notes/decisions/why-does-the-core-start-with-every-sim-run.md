---
title: Why does the core start with every sim run?
about: [architecture/core]
date: 2026-10-25
rests_on: [how-does-a-program-get-its-mask-ahead-of-an-aircrafts]
code: [src/apps/desktop/src/jobs/keeper.rs]
---

So that it's already running by the time anything needs it: before the aircraft loads, after a crash mid-flight, and before a host's session reaches the sim. The core is the Dual Input program that runs out of sight on each pilot's PC. The desktop app, the tray program that runs from the pilot's login, starts the core with every run of the sim, session or not, and starts it again after it crashes. No code in the sim starts it.

We decided this on 2026-10-07, and added starting it again after a crash on 2026-10-08 (decision 002).

## Why so early

- **To get ahead of the aircraft.** Some aircraft read the pilot's yoke and throttle through their own code before the sim does. One is A2A's PA-24. A program that takes a masking group, SimConnect's way to hear the pilot's input first and hold it back, before such an aircraft loads gets ahead of it. A program that takes one after doesn't ([what we measured](../findings/how-does-a-program-get-its-mask-ahead-of-an-aircrafts.md)). The core takes its group as soon as it connects to the sim. Nothing uses that place yet. [Picking up the levers as control passes](../items/pick-up-the-levers-as-control-passes.md), an idea we haven't built, would need it.
- **To come back after a crash.** A core that crashes mid-flight stays down until something starts it again. Restarted, it brings its pilot back to the session ([how](why-does-a-crashed-core-come-back-as-a-late-joiner.md)).
- **For a host before the sim.** A host can start a session, and a crew member can enter its code, before the sim runs.

## What it was chosen over

- **Starting the core when the pilot starts or joins a session.** Code in the sim can reach a program on the PC only if that program is already listening. We found no way for a panel to start one, though that's unverified. A start button in the EFB app would need the program that starts the core to listen for it too. A core started after the flight loads would also miss its place ahead of an aircraft like the PA-24.
- **A program the sim launches from `exe.xml`,** the sim's list of programs to start with it. ChasePlane's bridge, started that way, came up 79s and 102s after two sim starts, too late to get ahead of the aircraft.

## What it costs

A core that runs through every sim run, with or without a session, has to cost little while it's idle. A Rust program showing only a tray icon took 1.0 MB of private working set, the figure Task Manager shows (measured 2026-10-08, `experiments/areas/architecture/results/p01-tray-runtimes-2026-10-08-17-12-53.txt`). The core built in stage 2, with no units yet, held 1.0 MB idle with no session (`experiments/areas/core/results/2026-10-20-stage-2-budgets.txt`). Its budget with no session is under 30 MB, and under 0.5% of one CPU core for the threads around its loop. Nothing since has measured the whole core idle. The test that would, `the_core_idles_under_30_mb` in `src/apps/core/tests/core.rs`, runs by hand, and now runs the full core, but no result of it has been recorded since stage 2.

What the core does while no session runs is in [how a session starts and ends](../how-it-works/how-does-a-session-start-and-end.md).

## History

- 2026-10-25: Opening the desktop app's window started a core too. Stage 11b took the open window out of what wants a core (decision 050).
- 2026-10-18: The watcher, a separate program that started with Windows, started the core with the sim and again after an exit while the sim ran. The desktop app also started the core when the pilot opened it. Decision 050 replaced the watcher with the desktop app running from login, which also starts a core while a session is held with the sim closed.
