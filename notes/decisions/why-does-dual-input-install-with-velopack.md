---
title: Why does Dual Input install with Velopack?
about: [tray-app]
date: 2026-10-18
rests_on: []
code: [tools/lib/release.ts, src/apps/desktop/src/main.rs, src/apps/desktop/src/jobs/updates.rs]
---

Because it installs and updates without an administrator, keeps every program at one path, and downloads only what changed in an update. No other ready-made installer we looked at did all three. Velopack is an open-source installer and updater for Windows apps, under the MIT license. It gives us Setup.exe, which a pilot runs once, and Update.exe, which puts each new release in place.

We decided this on 2026-10-18, from the docs and source of each candidate (`experiments/areas/install/results/2026-10-18-installer-frameworks.txt`). [How does Dual Input install?](../how-it-works/how-does-dual-input-install.md) and [how does an update arrive?](../how-it-works/how-does-an-update-arrive.md) say what became of it.

## What we needed

- **No administrator, at the install or at any update.** Updates go in by themselves while the sim is closed, and a prompt each time would stop that.
- **One path for the core,** the program that runs the shared flight. The [firewall rule](../how-it-works/how-does-dual-input-get-its-firewall-rule.md) that lets other pilots connect names it by its full path, so an install folder named for its version would break the rule at every update.
- **Several programs and our add-on for the sim, as one release.** They only work together at the same version.
- **Updates from GitHub Releases,** where we publish, and small ones.
- **WebView2 on a PC that lacks it.** It's the part of Windows that draws the tray app's window.

## How Velopack does it

- It installs into the pilot's own account, in `%LOCALAPPDATA%\DualInput\`.
- An update swaps the folder with the programs, `current\`, for a new one by two renames, so each program keeps its path (read in velopack 1.2.161, `src/bins/src/commands/apply_windows_impl.rs`).
- It knows one main program, which for us is the tray app, the one that runs from login. Everything else rides along in the same folder.
- It makes a delta between two releases, a file with only what changed. The first one we tried was 3.0 MB, for a release of about 16 MB, though little but the version had changed in it (measured 2026-11-10).

## What it was chosen over

| | Why not |
| --- | --- |
| **Tauri's own installer and updater,** the runner-up. Tauri is what the tray app is built with | Each update downloads the whole installer again and writes its files in place, one by one. It would also have stopped only the tray app before that, not the core or its helper |
| **An MSI for the whole PC,** from Tauri or cargo-wix | An administrator prompt at every update. cargo-wix also has no updater |
| **Inno Setup** | No updater, and nothing for WebView2 |
| **cargo-dist** | Made for command-line tools: no shortcuts, no start at login, nothing for WebView2 |
| **An installer of our own** | All of it would be ours to write, with every way a half-done update can fail |

Tauri's came close. It needs no administrator either, keeps its folder, can carry WebView2 for a PC that's offline, and signs each update with a key of ours, which Velopack doesn't. The small downloads decided it (read in tauri-bundler 2.10.3, `installer.nsi`, and tauri-plugin-updater 2.14.0, `plugins/updater/src/updater.rs`).

We also looked at how other tools for the sim install. FS Copilot, another shared-cockpit app, comes as an archive with no installer, and its update notice opens the release page in a browser. YourControls and FlyByWire each wrote an installer program of their own. fsc-editor, our earlier editor for FS Copilot's profiles, installs into the pilot's account for the same reason we do (`experiments/areas/install/results/2026-10-18-prior-installers.txt`, and `2026-10-18-installer-frameworks.txt` for YourControls and FlyByWire).

## What it costs us

- **Update.exe kills whatever runs from Dual Input's folder.** So the tray app hands over to it only [once the core has exited](../how-it-works/how-does-an-update-arrive.md). For the same reason, we turned off Velopack's habit of installing a waiting update as the app starts, which could be in the middle of a flight.
- **Our own code can't ask the pilot for anything during an install or an uninstall.** What Velopack runs for us then may show no window. So the firewall rule is added by the tray app afterwards, and [stays behind after an uninstall](../how-it-works/what-does-uninstalling-take-away.md#what-stays).
- **It checks a download's size and SHA-256, and no signature.** What a pilot trusts is the connection to GitHub and our account there ([why is Dual Input not signed?](why-is-dual-input-not-signed.md)).
- **A swap that fails halfway isn't undone.** If the second rename fails, Velopack says the app was left broken, and its code to roll back is commented out (read in 1.2.161, `apply_windows_impl.rs`). We haven't seen it happen. Running Setup.exe again should mend it.
- **A PC without WebView2 needs the internet at the install.**
- **Packing a release needs Microsoft's .NET SDK.** None of it reaches the pilot.
- **It's young.** Its 1.x releases began on 2026-05-26. The version of its packing tool has to match the version in the tray app, so `velopackVersion` in `tools/lib/release.ts` reads it from there.

## History

- 2026-10-18: Velopack's main program was to be the watcher, a small program beside the tray app. The tray app [took over its jobs](why-does-one-program-run-from-login.md) the same day.
