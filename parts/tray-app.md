---
name: Tray app
also: [desktop app, dualinput-desktop.exe, desktop-shell, tray icon, watcher, installer, updater, Velopack, Setup.exe, Update.exe, install, update, uninstall, Start with Windows, firewall rule, welcome, desktop.log, usage.jsonl]
date: 2026-12-24
code: [src/apps/desktop, src/platform/desktop-shell]
replaces: [record/areas/install/01-installing-and-updating.md, record/areas/install/log.md, record/decisions/015-watcher-reads-files-core-writes.md, record/decisions/028-desktop-pages-react-vite-tailwind.md, record/decisions/050-desktop-app-does-watchers-jobs.md]
---

The tray app is the small Windows program that runs from a pilot's login as an icon in the tray, and starts the rest of Dual Input when the sim starts. It also installs, updates, and uninstalls Dual Input.

From login, it:

- waits for the sim, starts the [core](architecture/core.md) with it, and starts it again if it crashes. The core is the program that runs the shared flight, which pilots know as the Dual Input service;
- looks for updates, and installs them while the sim is closed;
- puts our package, the add-on the sim loads, in the sim's Community folder whenever it's missing or of another version;
- checks that Windows Firewall lets other pilots' PCs reach the core, and adds the rule for it when the pilot agrees;
- shows, in a small window, what it takes of the PC. Everything a pilot flies with is in the [EFB app](efb-app.md) instead.

The code calls it the desktop app, as the old record did: its program is `dualinput-desktop.exe`, in `src/apps/desktop`, and its window's pages are in `src/platform/desktop-shell`. Tauri, a framework for desktop programs, opens its window, and Velopack, an installer and updater other apps use too, puts each release in place.

The docs tell pilots what it does, and what they lose without it, in [What runs on your PC](https://docs.dualinput.app/pilots/what-runs-on-your-pc).

## Running from login

- [Why does one Dual Input program run from the pilot's login?](../notes/decisions/why-does-one-program-run-from-login.md)
- [How does the tray app keep the core running?](../notes/how-it-works/how-does-the-tray-app-keep-the-core-running.md)
- [What does the tray app cost a PC?](../notes/findings/what-does-the-tray-app-cost-a-pc.md)
- [How does Windows say a startup app is turned off?](../notes/findings/how-does-windows-say-a-startup-app-is-off.md)

## Its window

- [What does the tray app show a pilot, and why?](../notes/decisions/what-does-the-tray-app-show-a-pilot.md)
- [What does the welcome show a new pilot?](../notes/decisions/what-does-the-welcome-show-a-new-pilot.md)
- [Why is the tray app built with Tauri?](../notes/decisions/why-is-the-tray-app-built-with-tauri.md)
- [Why do our screens draw with React and a kit of our own?](../notes/decisions/why-do-our-screens-draw-with-react-and-a-kit-of-our-own.md)
- [Why does Dual Input's icon look the way it does?](../notes/decisions/why-does-dual-inputs-icon-look-the-way-it-does.md)

## Installing and uninstalling

- [How does Dual Input install?](../notes/how-it-works/how-does-dual-input-install.md)
- [Why does Dual Input install with Velopack?](../notes/decisions/why-does-dual-input-install-with-velopack.md)
- [How does our package get into the Community folder?](../notes/how-it-works/how-does-our-package-get-into-community.md)
- [What does uninstalling take away?](../notes/how-it-works/what-does-uninstalling-take-away.md)

## Updates

- [How does an update arrive?](../notes/how-it-works/how-does-an-update-arrive.md)
- [Does Windows show a notification while the sim runs?](../notes/findings/does-windows-show-a-notification-while-the-sim-runs.md)

## What Windows makes of it

- [How does Dual Input get its firewall rule?](../notes/how-it-works/how-does-dual-input-get-its-firewall-rule.md)
- [Why is Dual Input not signed?](../notes/decisions/why-is-dual-input-not-signed.md)

## Beside the EFB app and the core

- [Why is the EFB app Dual Input's one full window?](../notes/decisions/why-is-the-efb-app-dual-inputs-one-full-window.md)
- [Why does the EFB app talk to the tray app directly?](../notes/decisions/why-does-the-efb-app-talk-to-the-tray-app-directly.md)
- [What does the EFB app's Settings tab hold?](../notes/decisions/what-does-the-settings-tab-hold.md) Start with Windows and the update are there too.
- [Why does the core start with every sim run?](../notes/decisions/why-does-the-core-start-with-every-sim-run.md)
- [How does the core start and exit?](../notes/how-it-works/how-does-the-core-start-and-exit.md)
- [Why does every link between our programs end at the core?](../notes/decisions/why-does-every-link-between-our-programs-end-at-the-core.md) The tray app has two of the links that don't.
