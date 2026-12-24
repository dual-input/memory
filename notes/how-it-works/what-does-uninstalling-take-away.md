---
title: What does uninstalling take away?
about: [tray-app]
date: 2026-11-10
code: [src/apps/desktop/src/main.rs, src/apps/desktop/src/jobs.rs, src/apps/desktop/src/jobs/package.rs, src/apps/desktop/src/start_with_windows.rs]
---

Everything of Dual Input's but its Windows Firewall rule. The programs go, our add-on goes from the sim's Community folder, and so do the pilot's settings, recordings, and logs. A pilot who uninstalls because of a problem should [send us the log](https://docs.dualinput.app/send-a-bug-report) first.

The pilot starts it from Windows' list of installed apps. Nothing else does: [an update](how-does-an-update-arrive.md) and [running Setup.exe again](how-does-dual-input-install.md#running-setupexe-again) leave the pilot's files alone.

## What goes

It runs in three steps. Velopack, the installer Dual Input uses, stops every program running from Dual Input's folder. It then runs the tray app once more, as its uninstall hook, a short run in which an app can clean up after itself. Last, it deletes what it installed (read in velopack 1.2.161, `src/bins/src/commands/uninstall.rs`).

| What goes | Deleted by |
| --- | --- |
| [Our package](how-does-our-package-get-into-community.md), the add-on in Community, for each edition of the sim | Our hook |
| The registry value that starts the tray app at login | Our hook |
| [The data folder](where-does-the-core-keep-its-files.md), `%APPDATA%\DualInput\`: the settings, the pilot's name and color, every recording and log, the downloaded profiles, and the tray app's figures | Our hook |
| The programs, the downloaded releases, and what the tray app's window kept, in `%LOCALAPPDATA%\DualInput\` | Velopack |
| The Start menu's shortcut, and the entry in Windows' list of installed apps | Velopack |

For a profile author, the data folder also holds the [profiles they built to test](what-is-the-local-folder.md) and the [MCP server](how-is-the-mcp-server-set-up.md) for AI tools. The files they wrote the profiles in aren't there, unless they put them there.

A pilot who wore Dual Input's invisible uniform [gets the sim's normal avatar back](how-does-a-pilot-hide-the-sims-own-avatar.md).

## What stays

- **The firewall rule,** "Dual Input", which now names a program that's gone. Removing it would take an administrator prompt, and Velopack's hooks "may not show any UI" (documented, [Velopack's hooks](https://docs.velopack.io/integrating/hooks)). If the pilot installs Dual Input again, the core, the program the rule is for, has the same path, so the rule works again and [nothing is asked](how-does-dual-input-get-its-firewall-rule.md).
- **Windows' own switch for starting at login,** if the pilot ever flipped it. Windows keeps it [apart from the value we delete](../findings/how-does-windows-say-a-startup-app-is-off.md), so one that's off should still be off after a reinstall (from the code).
- **WebView2,** if Setup.exe had to install it. Other apps use it too, and nothing in the uninstall removes it.

## In the middle of a flight

Uninstalling stops the core, the program that runs the shared flight, with no goodbye:

- **The others see [a lost link](how-does-a-core-tell-a-pilot-who-left-from-a-lost-link.md),** not a pilot who left, and [count the pilot out after 30 minutes](when-does-a-link-count-as-lost-and-how-does-it-come-back.md#out-after-30-minutes). If that pilot was flying, another can [take control](what-comes-back-after-something-goes-down.md#who-flies).
- **The pilot doesn't come back by themselves.** The file that would bring them back is deleted with the data folder.
- **Their aircraft is let go.** What the sim has loaded of ours stays until the sim closes, and our module there [frees an aircraft it had frozen](what-happens-when-our-module-stops.md#what-lets-a-frozen-aircraft-go) about a second after the core stops.
- **The EFB app says the service isn't running,** and to open it from the Start menu, where it no longer is.

We left it so, since nobody is likely to uninstall in the middle of a shared flight. Leaving the session first, or [Quit](../decisions/what-does-the-tray-app-show-a-pilot.md#quit-asks-first) in the tray, tells the others properly.

## What we've seen

We uninstalled twice from Windows' list on 2026-11-10, the first time with the sim running and no session. That one took 3.75 seconds and stopped the tray app and the core. The sim held none of our package's files. Both times, everything in the table was gone, and the firewall rule was still there (measured on our development machine, Windows 11, MSFS 2024's Steam edition, `experiments/areas/install/results/2026-11-10-release-cases.txt`).

## What hasn't been tried

[An item](../items/try-the-rest-of-installing-and-updating.md) has these to try.

- **In a session.** The section on a flight comes from the code, and from cores that were stopped in other ways. Two pilots in a session, one of whom uninstalls, would settle it.
- **With an AI tool running the MCP server.** It runs from the data folder, so Velopack doesn't stop it, and Windows won't delete a program that's running. The hook makes one try at the whole folder and ignores a failure, so more than the server could stay.
- **With a full data folder.** Recordings can take 1 GB, and Velopack stops the hook after 30 seconds by its docs, or 60 by its source.
- **With the Microsoft Store edition of the sim.**

If something does stay, no log says why. The hook runs before the tray app opens its log, since the log is in the folder it deletes.

## In the code

`uninstalling` in `src/apps/desktop/src/jobs.rs` is the hook, and `main.rs` hands it to Velopack before it opens the log. `remove` in `jobs/package.rs` deletes a folder, or only the link if the folder is one.
