---
title: Move installing and updating
about: [project-memory, tray-app]
date: 2026-12-24
type: upkeep
status: done
project: move-the-old-record
led_to: [how-does-the-tray-app-keep-the-core-running, what-does-the-tray-app-show-a-pilot, why-does-one-program-run-from-login, why-is-the-tray-app-built-with-tauri, what-does-the-tray-app-cost-a-pc, how-does-windows-say-a-startup-app-is-off, how-does-dual-input-install, how-does-our-package-get-into-community, what-does-uninstalling-take-away, why-does-dual-input-install-with-velopack, what-does-the-welcome-show-a-new-pilot, how-does-an-update-arrive, how-does-dual-input-get-its-firewall-rule, why-is-dual-input-not-signed, does-windows-show-a-notification-while-the-sim-runs, how-does-the-sim-remember-which-add-ons-are-off, reinstalling-doesnt-mend-a-damaged-package, the-tray-apps-log-keeps-the-home-folder, try-the-rest-of-installing-and-updating]
---

What the installer puts where, how updates arrive, and what the desktop app does from login.

It's one part now, the [tray app](../../parts/tray-app.md), which is what pilots call that program, since it installs, updates, and uninstalls everything else. How a release is built and published comes with [building, testing, and releasing](move-building-testing-and-releasing.md).

`record/areas/install/` is gone, with decisions 015, 028, and 050, two entries of `record/areas/architecture/log.md`, and nine sections of `record/areas/architecture/decisions.md`. So is what was left of `record/areas/interface/`: the tray app's screens, and two sections on the core's log and a profile's status, whose notes were here already. Nine raw results moved to `experiments/areas/install/results/`. Seven docs pages name the notes in their sources.

The check corrected 14 details, and found eight small facts that no note had.
