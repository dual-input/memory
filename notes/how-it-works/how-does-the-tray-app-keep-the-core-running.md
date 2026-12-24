---
title: How does the tray app keep the core running?
about: [tray-app, architecture/core]
date: 2026-11-16
code: [src/apps/desktop/src/main.rs, src/apps/desktop/src/jobs.rs, src/apps/desktop/src/jobs/keeper.rs, src/apps/desktop/src/jobs/core.rs, src/apps/desktop/src/jobs/sim.rs, src/apps/desktop/src/processes.rs, src/apps/desktop/src/one_app.rs, src/apps/desktop/src/start_with_windows.rs, tools/bench/scenarios/desktop-app.ts]
---

It looks for the sim every 2 seconds, starts the core as soon as it finds it, and starts it again 2 seconds after a crash. The tray app is the small Windows program that runs from the pilot's login. The core is the program that runs the shared flight while the sim does, which pilots know as the Dual Input service, and nothing else on a pilot's PC starts it.

[Why the core runs with every sim run](../decisions/why-does-the-core-start-with-every-sim-run.md), and [how the core itself starts and exits](how-does-the-core-start-and-exit.md), have notes of their own.

## At login

Windows starts the tray app from a registry value named `Dual Input`, under `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`. It runs `dualinput-desktop.exe --tray`, and `--tray` brings it up as an icon alone. [Installing](how-does-dual-input-install.md) writes the value, and the Start with Windows switch deletes it or writes it again. The pilot can also turn it off [in Windows' own list](../findings/how-does-windows-say-a-startup-app-is-off.md).

Windows doesn't promise to run these programs promptly ([Microsoft's page](https://learn.microsoft.com/en-us/windows/win32/setupapi/run-and-runonce-registry-keys)). On our development machine, with eight others in the list, the tray app started 71 seconds after the sign-in. The sim may already be running by then, so the tray app looks for it before it does anything else.

Opened from the Start menu instead, it opens its window too. If the sim is running, it starts a core at once.

## Noticing the sim

- **While it knows of no sim,** it goes through the PC's processes every 2 seconds and reads each one's program name, looking for `FlightSimulator2024.exe`. It can't open other accounts' processes or most of Windows' services, which doesn't matter, since the sim runs as the pilot. This look is [most of the CPU the tray app uses](../findings/what-does-the-tray-app-cost-a-pc.md).
- **Once it finds the sim,** it stops looking. It holds the sim's process open, and Windows wakes it when that process ends.

Windows can also report each process as it starts, through `Win32_ProcessStartTrace`, but it refused that to a program without administrator rights (measured 2026-10-18).

## When it wants a core

- **While the sim runs.**
- **While the pilot is in a session,** which the tray app knows from [the session file](how-does-a-session-start-and-end.md#the-session-file) the core keeps on disk. A pilot whose sim closed while the others fly on is still in the session, so their core has to come back after a crash too.

The tray app's own window needs no core, so opening it starts none.

When it wants a core, it first looks for one that's already running, such as one left by a tray app that was ended in Task Manager. [The port file](where-does-the-core-keep-its-files.md#the-port-file) names that core's process. If there's none, it starts `dualinput-core.exe` from its own folder. Either way it holds the core's process open and waits for it to exit. Nothing ties the two together, so a core lives on if the tray app is killed. Quitting from the tray [ends both](../decisions/what-does-the-tray-app-show-a-pilot.md#quit-asks-first), once the pilot confirms it.

## When it starts one again

It goes by the core's exit code:

| The core exited with | Which means | The tray app |
| --- | --- | --- |
| 0 | It chose to stop: the pilot quit, or the sim closed with no session held | Starts none until the sim next starts |
| 0, and the sim had already started again | It stopped for the sim's last run | Starts one for the new run at once |
| Anything else, or Windows gives no code | It crashed | Starts one 2 seconds later, if it still wants one |

A core that can't be started counts as a crash. There's no limit on the tries, so a core that crashes at every start is started again every 2 seconds for as long as it's wanted.

After a crash in a session, the new core [rejoins it by itself](how-does-a-restarted-core-rejoin-its-session.md).

### A core that just crashed has to read as gone

A crashed core leaves its port file behind, and Windows lets a process that has ended be opened by its ID for as long as any program still holds it. So before the tray app takes a process for a running core, it checks that the process hasn't ended (`Held::open` in `processes.rs`). Without that check, it found the dead core again and again, 12,811 times in the worst run, and the restart came up to 1.2 seconds late. What was holding the dead process open is unknown.

## How long it takes

| | Budget | On the bench | With the real sim |
| --- | --- | --- | --- |
| A core, after the sim's process appears | 3s | 1.8s to 2.5s | 1.1s or less, in three starts |
| A core, after one crashes | 3s | 2.03s to 2.06s | Not timed |

Up to 2 seconds of the first is the wait for the next look. The bench is our automatic test, with a copy of `ping` named as the sim's program standing in for the sim: `node tools/bench.ts desktop-app`.

## When it closes the sim itself

Three buttons in the EFB app have the tray app close the sim and start it again: Install and restart, and Restart the sim to update, both for [an update](how-does-an-update-arrive.md#what-the-pilot-can-press), and [Restart the sim](../decisions/why-does-the-efb-app-talk-to-the-tray-app-directly.md#what-crosses). It asks the sim's window to close, as its close button does, and starts the sim again once our package is in place. It stops waiting after 2 minutes, and starts nothing if the pilot has started the sim already. The new run gets a core like any other.

## A second start

Only one tray app runs for each data folder, the folder where Dual Input keeps a pilot's files. Two would mean two icons, and two programs writing [the same figures](../decisions/what-does-the-tray-app-show-a-pilot.md#the-figures). A second start passes on what it was started for, and exits:

- From the Start menu, the running tray app opens its window, or brings it to the front.
- With `--tray`, nothing shows.

The first tray app holds a named pipe, a Windows channel between programs, named for its data folder, and Windows lets only one program create it. A second start that finds the pipe taken writes its request there. If the pipe can't be created or reached at all, that start runs on as a tray app, rather than leave the pilot with none.

A developer's tray app, started with `--data <folder>`, has a pipe of its own, so it runs beside the installed one, and passes the folder on to the cores it starts.

## Where to look

The tray app logs each step to `%APPDATA%\DualInput\app\desktop.log`: "the sim started, as process …", "started the core, as process …", "found the core … running", "the core exited with 0x…", and "the sim closed".

The measurements are in `experiments/areas/install/results/`:

- `2026-11-16-desktop-app-crash-restart.txt`: the restarts after a crash, with and without the check
- `2026-11-11-desktop-app-bench.txt` and `2026-11-16-desktop-app-walk.txt`: the starts on the bench
- `2026-11-10-release-cases.txt`: the starts with the real sim, and the sign-in
- `2026-10-18-windows-and-msfs-facts.txt`: what Windows lets a program without administrator rights see

## What isn't known

**The Microsoft Store edition of the sim.** Pilots' crash reports give its process [the same name](../findings/what-reaches-a-program-when-the-sim-closes-or-crashes.md#the-processs-name), but we haven't seen it, or tried whether the tray app can open it. Starting the sim on a PC that has that edition, and reading `desktop.log`, would settle both.

## History

- 2026-11-16: The tray app could take a core that had just crashed for a running one, so a restart came up to 1.2 seconds late. The same day, the look for the sim stopped listing every thread on the PC, which had cost five times the CPU.
- 2026-10-25: An open window of the tray app started a core too, and kept it running.
