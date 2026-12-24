---
title: How does Dual Input install?
about: [tray-app]
date: 2026-11-10
code: [src/apps/desktop/src/main.rs, src/apps/desktop/src/jobs.rs, src/apps/desktop/src/places.rs, src/apps/desktop/src/start_with_windows.rs, tools/lib/release.ts, tools/splash.ts]
---

A pilot runs one file, `DualInput-win-Setup.exe`, which puts Dual Input's programs in a folder of their own Windows account, without asking for an administrator, and starts the tray app. The tray app is the small program that runs from login as an icon in the Windows tray. It does the rest: it copies our add-on into the sim, and offers to add a firewall rule.

Setup.exe is made by Velopack, an installer and updater that other apps use too ([why we use it](../decisions/why-does-dual-input-install-with-velopack.md)). The docs walk a pilot through the install, in [Install Dual Input](https://docs.dualinput.app/pilots/install-dual-input).

## Step by step

1. **Windows may warn first.** It can show "Windows protected your PC", since [Dual Input isn't signed](../decisions/why-is-dual-input-not-signed.md). The pilot clicks More info, then Run anyway.
2. **Setup.exe looks for WebView2,** the part of Windows that draws the tray app's window. Windows 11 has it. If it's missing, Setup.exe asks the pilot, then downloads and runs Microsoft's installer for it, which needs the internet (read in velopack 1.2.161, `src/bins/src/windows/prerequisite.rs` and `runtimes.rs`).
3. **It puts the programs in place** behind its splash, a pixel-art approach at night, in a Cessna 172, with a progress bar under it.
4. **It runs the tray app once, as its install hook:** a short run in which an app can finish its own install (`installed` in `jobs.rs`). Ours turns on Start with Windows, then waits 3 seconds.
5. **It starts the tray app for real,** telling it that this is the first run. The tray app opens [the welcome](../decisions/what-does-the-welcome-show-a-new-pilot.md).
6. **The tray app starts its work.** It looks for the sim, checks for an update, and, if the sim is closed, copies [our package](how-does-our-package-get-into-community.md), the add-on the sim loads, into the sim's Community folder. If the sim is already running, it starts the core, the program that runs the shared flight, and the package waits until the sim closes.

The only administrator prompt comes from the welcome, if the pilot clicks Add the rule ([the firewall rule](how-does-dual-input-get-its-firewall-rule.md)).

In our first install of a release, the programs were in place after 0.44 seconds, the splash stayed up for 3.06 more, and our package was in Community in the same second as the tray app started (measured on our development machine, Windows 11, 2026-11-10, `experiments/areas/install/results/2026-11-10-release-cases.txt`).

### Why it waits 3 seconds

So that the pilot sees the splash as more than a flash. An install takes so little time that the splash would be gone after 0.3 to 1.0 seconds (measured on our development machine, 2026-11-10, `experiments/areas/install/results/2026-11-10-splash-timing.txt`). Setup.exe keeps it up for as long as the install hook runs, up to 30 seconds. The price is that the welcome opens 3 seconds later. Only an install shows the splash. [An update](how-does-an-update-arrive.md) shows a progress window of Velopack's instead.

## Where everything goes

| What | Where |
| --- | --- |
| The tray app, the core, the core's Windows helper, the files they load, and a copy of our package | `%LOCALAPPDATA%\DualInput\current\` |
| Velopack's own program, `Update.exe` | `%LOCALAPPDATA%\DualInput\` |
| The releases Velopack downloads | `%LOCALAPPDATA%\DualInput\packages\` |
| What WebView2 keeps for the tray app's window | `%LOCALAPPDATA%\DualInput\webview\` |
| The pilot's settings, recordings, and logs | `%APPDATA%\DualInput\`, [the data folder](where-does-the-core-keep-its-files.md) |
| The tray app's own log and figures | `%APPDATA%\DualInput\app\` |
| Our package | `dualinput`, in the sim's [Community folder](../../parts/sim/packages.md) |

- **The programs are in the pilot's own account,** so neither the install nor an update needs an administrator.
- **They keep one path from release to release.** An update swaps the whole `current\` folder for a new one of the same name. The firewall rule names the core by its full path, so it goes on matching.
- **The pilot's data is outside the programs' folder,** since Velopack empties that folder at an uninstall, and stops every program running from it at each update. [The MCP server](how-is-the-mcp-server-set-up.md), which AI tools use to help write profiles, sits in the data folder for that second reason.
- **WebView2's files are inside it,** so that an uninstall takes them too.

## What it adds to Windows

| What | For |
| --- | --- |
| "Dual Input" in the Start menu | Opening the tray app's window. There's no shortcut on the desktop |
| "Dual Input" in Windows' list of installed apps | [Uninstalling](what-does-uninstalling-take-away.md) |
| A value named `Dual Input` under `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` | [Starting the tray app at login](how-does-the-tray-app-keep-the-core-running.md#at-login). It runs the tray app with `--tray`, so that only the icon shows. Velopack's own shortcut for starting at login couldn't carry that |
| A rule named "Dual Input" in Windows Firewall | Letting other pilots' PCs connect. Only if the pilot agrees |
| WebView2 | Only if it was missing |

## Running Setup.exe again

Over an existing install, it asks the pilot to confirm, stops our programs, puts its own version in place, and runs the install hook again (read in velopack 1.2.161, `src/bins/src/commands/install.rs`). It doesn't run the uninstall hook, so the pilot's settings and recordings stay. From our code:

- **Start with Windows comes back on,** if the pilot had turned it off in Dual Input. If they turned it off [in Windows' own list](../findings/how-does-windows-say-a-startup-app-is-off.md), it stays off.
- **The welcome shows again,** without its firewall step if the rule is there.
- **Our package is copied only if it's missing or of another version,** so a damaged one of the same version [isn't repaired](how-does-our-package-get-into-community.md#what-it-doesnt-catch). Uninstalling first does repair it.
- **In a session, the core is stopped with no goodbye.** The session file is still there, so the new tray app starts a core, and the pilot should [come back as after a crash](how-does-a-restarted-core-rejoin-its-session.md).

What we've run is an install after an uninstall, with the sim running, on 2026-11-10: the welcome skipped the firewall step, no prompt showed, a core started, and the package waited for the sim to close.

## What hasn't been tried

[An item](../items/try-the-rest-of-installing-and-updating.md) has these to try.

- **Windows 10 without WebView2.** We have no such PC. It should end in an install with no administrator prompt.
- **Setup.exe over an install, and in a session.** Two pilots in a session, one of whom runs it, would settle both.
- **The Microsoft Store edition of the sim,** and a sim that has never run. Both matter for [our package](how-does-our-package-get-into-community.md#how-it-finds-the-folder).

## In the code

`pack` in `tools/lib/release.ts` tells Velopack what Setup.exe is to do, and `layOutRelease` there lays out what becomes `current\`. `main.rs` answers Velopack's hooks near its start, before it opens the log or a window. The splash is drawn by `node tools/splash.ts`. For a new picture: Velopack takes a PNG, JPEG, or GIF, and draws it at its own size times Windows' display scaling, up to 70% of the monitor. The progress bar covers the bottom 12 pixels, times the scaling, and its color has to be written `#RRGGBB`. Every frame is unpacked before the window appears, so ours should take about 95 MB at 150% scaling (read in velopack 1.2.161, `src/bins/src/windows/splash.rs`; the memory is worked out, not measured). What the tray app did at a first run is in its log, `%APPDATA%\DualInput\app\desktop.log`.
