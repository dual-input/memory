---
title: What does the tray app cost a PC?
about: [tray-app]
date: 2026-11-16
evidence: measured
seen_on: ["our development machine, Windows 11 Pro 10.0.26200"]
code: [src/apps/desktop/src/processes.rs, src/apps/desktop/src/jobs.rs, src/apps/desktop/src/usage.rs, tools/bench/desktop.ts, tools/bench/scenarios/desktop-app.ts]
---

With no window open, about 3.5 MB of memory and 0.07% of one CPU core, which is 0.004% of a PC with 16 threads. The tray app is the small Windows program that runs from the pilot's login, waits for the sim, and installs Dual Input's updates. While its own window is open it takes about 80 MB, and it gives that back when the window closes.

The docs and the welcome tell pilots "about 5 MB of memory and practically no CPU".

## Memory

This is the private working set, the number in Task Manager's Memory column.

| State | Memory | Measured on |
| --- | --- | --- |
| In the tray, the sim closed | 3.3 MB to 3.5 MB | The bench, three runs, 2026-11-16 |
| Its window open | 79 MB to 84 MB, all but 5 MB to 6 MB of it in six processes of WebView2, the Windows browser engine that draws the window | An installed release, opened three times, 2026-11-10 |
| Its window closed again | 4.9 MB and 6.0 MB, with no WebView2 process left | The same release, closed twice |

The last two rows are with the sim running. That release took 4.9 MB then before any window had opened, so the extra over the first row isn't left behind by the window.

A debug build read 95 MB to 114 MB with its window open on 2026-11-04, so measure the window on a release build.

[Why the tray app is built with Tauri](../decisions/why-is-the-tray-app-built-with-tauri.md) has what bare programs took, in Tauri and in what we weighed against it.

## CPU

Nearly all of it was one job: looking for the sim. Every 2 seconds, while the sim is closed, the tray app goes through the PC's processes to see whether the sim is among them. On 2026-11-16, that took nine tenths of its CPU, until we changed how it looks:

| CPU in each minute, after the first | Before | After |
| --- | --- | --- |
| 30 looks for the sim | 120ms to 127ms | 22ms to 27ms |
| The minute's sample, for [the figures in its window](../decisions/what-does-the-tray-app-show-a-pilot.md#the-figures) | 5ms to 7ms | 7ms to 10ms |
| What it checks after each event, such as whether a core runs | 3.5ms to 3.7ms | 3.3ms to 4.0ms |
| Reading whether Windows starts it at login, every 5 seconds | 0.7ms to 0.8ms | 0.7ms |
| Everything else | 2.1ms to 2.7ms | 2.2ms to 2.6ms |
| **All of it** | 133ms to 140ms | 35ms to 43ms |

### What made a look expensive

The list of processes we asked Windows for also holds a record of every thread. The PC ran 348 processes with 7,146 threads, so each look copied 807 KB to find one name. That made the tray app's cost depend on what else the pilot runs: its reading rose from about 0.15% of a core on 2026-11-11 to as much as 0.29% on 2026-11-15, with no change in the tray app. We didn't note the thread count on the first day, so how much of that rise is threads is unknown.

We timed other ways to look, one look every 2 seconds:

| Look | CPU for each look | Processes it could name |
| --- | --- | --- |
| The whole list, with threads (`NtQuerySystemInformation`), as before | 4.1ms | All of them, about 350 |
| **Only the IDs (`EnumProcesses`), then opening each process for its name, as today** | 0.80ms | 208 |
| `NtGetNextProcess`, reading each one's name | 0.59ms | 231 |
| Only the IDs, then asking Windows for each name by its ID | 0.29ms | 350 |

Microsoft documents no call for that last one, so we took one that it does document. Today's look can't name the processes the pilot's account may not open. The sim isn't one of them, and the tray app couldn't watch it if it were.

Toolhelp, Windows' usual way to list processes, cost more than the whole list did. The minute's sample still uses it, since it needs to know which process started which.

## How to measure so little

- **Count cycles, not CPU time.** Windows adds CPU time in whole ticks of 15.6ms, to whichever thread is running as its clock ticks. A program that works for 1ms at a time gets a whole tick or nothing. The same quiet minute read 5, 7, and 9 ticks, which is 0.130%, 0.182%, and 0.234% of a core, on both sides of a 0.2% budget. The cycles Windows counts for a process (`QueryProcessCycleTime`), divided by the processor's base clock, read 0.154% and 0.139%. Checked on a program that kept a thread busy for 3,000ms, they gave 2,995ms.
- **Time a look on its own, 2 seconds after the last.** The same look took 1.5ms in a tight loop and 4.1ms alone, most likely because the processor's caches have gone cold by then (unverified). A loop is how the old look first seemed cheap, at 1.0ms.
- **Leave out the start.** The first minute holds the update check, the firewall check, and the package. The bench waits 15 seconds, then measures for 60.
- **Write down how many processes and threads the PC runs,** and close any game.
- **To find where it goes,** read each thread's cycles, then time each part of a copy of the program the same way. That's how the look for the sim stood out.

`figures` in `tools/bench/desktop.ts` reads both numbers for the bench, and the tray app reads itself the same way for its window. The bench counts a MB as 1,000,000 bytes, where Task Manager and the window count 1,048,576, so the bench's 3.5 MB is their 3.3 MB.

## Budgets

| With no window, and the sim closed | Budget | Last measured, in three runs |
| --- | --- | --- |
| Memory | Under 5 MB | 3.34 MB to 3.50 MB |
| CPU | Under 0.2% of one core | 0.062% to 0.073% |

`node tools/bench.ts desktop-app` checks both. The tray app has other budgets, for [how soon the core starts](../how-it-works/how-does-the-tray-app-keep-the-core-running.md#how-long-it-takes) and [how soon an update installs](../how-it-works/how-does-an-update-arrive.md).

## What isn't known

- **Other PCs.** Every number here is from one, with an AMD Ryzen 7 7800X3D. The average in a pilot's own tray app window would show theirs.
- **Its CPU while the sim runs.** It stops looking for the sim then, so it should take less (inference). The same measurement with the sim open would tell.

## Where to check

In `experiments/areas/install/results/`:

- `2026-11-16-desktop-app-walk.txt`: the CPU by part, the ways to look, and two of the bench's three last runs
- `2026-11-16-desktop-app-crash-restart.txt`: the third, at its end
- `2026-11-11-desktop-app-bench.txt`: the same minute in ticks and in cycles
- `2026-11-10-release-cases.txt`: the window, opened and closed

The debug build's readings, and the CPU of 2026-11-15, were kept only in [our old record's log](https://github.com/dual-input/dualinput/blob/80360104/record/areas/install/log.md).

## History

- 2026-11-16: The tray app listed every thread on the PC to find the sim, and used 0.23% to 0.29% of a core that day and the day before, over its budget.
- 2026-11-11: The bench read CPU time in ticks, 0.130% to 0.234% of a core, and we put the spread down to the PC around it.
