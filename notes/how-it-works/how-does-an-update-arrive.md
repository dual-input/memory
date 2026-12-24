---
title: How does an update arrive?
about: [tray-app]
date: 2026-11-12
code: [src/apps/desktop/src/jobs.rs, src/apps/desktop/src/jobs/updates.rs, src/apps/desktop/src/jobs/sim.rs, src/apps/desktop/src/jobs/core.rs, src/apps/desktop/src/main.rs, src/engines/messages/src/desktop.rs, src/platform/desktop-shell/src/window.tsx, src/platform/efb-shell/src/settings/settings-page.tsx, tools/bench/scenarios/desktop-app.ts]
---

By itself, while the sim is closed. The tray app, the small Windows program that runs from the pilot's login, finds the new version, downloads it, and installs it once the sim is closed and the pilot is out of any session. It asks nothing, and the next time the pilot starts the sim, they fly with the new version.

An update replaces everything of ours at once: the tray app, the core, which is the program that runs the shared flight, and our package, the add-on the sim loads. Velopack, [our installer](../decisions/why-does-dual-input-install-with-velopack.md), does the download and the swap. There's no setting to turn updates off, no way to skip one, and no channel for early versions.

## When it checks

- **As the tray app starts,** which is usually at login.
- **Each time the sim closes.** Pilots on different versions can't fly together, so a pilot may have just been refused a session for being behind. Closing the sim is then all they have to do.
- **Every 3 hours.**
- **When the pilot clicks** Check now, or Try again after a failure.

It looks at the newest 10 releases of our GitHub repository, through GitHub's list of releases (`GithubSource` in Velopack). The fixed address of the latest release would reach only that one's files, so a pilot two releases behind would get no delta and download everything. The price is GitHub's limit of 60 calls an hour from one internet address, shared by everyone behind it: a check takes one, and each file downloaded another. That's plenty for a check every 3 hours, but not for one every minute.

A draft isn't among the releases until we publish it. If a version was found and we've pulled it since, the next check forgets it.

Once a version is downloaded and waiting to install, it stops checking. A still newer one is found only after the waiting one is in (from the code).

## When it downloads

| | The sim is closed | The sim is running |
| --- | --- | --- |
| It checked by itself | At once | Once the sim closes |
| The pilot clicked Check now, or asked for the install | At once | At once |

An automatic download waits for the sim to close so that it never takes the pilot's connection in the middle of a flight. We decided that on 2026-11-03.

It downloads a delta, a file with only what changed, when it can, and the whole release when it can't or when the delta fails. A delta needs the running release's whole package, still in `%LOCALAPPDATA%\DualInput\packages\`, and one listed for each release since. So a pilot who cleared that folder downloads the whole release. The first delta we tried was 3.0 MB, though little but the version had changed in it. The first release we published, 0.1.0, was 16.4 MB whole. Velopack checks each file's size and SHA-256, and [no signature](../decisions/why-is-dual-input-not-signed.md#what-vouches-for-an-update-instead).

## What holds it back

A downloaded version installs as soon as all of these are true:

| What has to be true | Why |
| --- | --- |
| The sim is closed | The sim loads our package only as it starts, so the new programs would be running beside the old package |
| The pilot is in no session | A crew flies on one version. After a sim crash, the pilot is still in their session, and a core on a newer version couldn't [rejoin it](how-does-a-restarted-core-rejoin-its-session.md). The tray app goes by [the session file](how-does-a-session-start-and-end.md#the-session-file) |
| No core is running | Update.exe, Velopack's program that makes the swap, kills every program running from Dual Input's folder. A core [exits by itself](how-does-the-core-start-and-exit.md) as the sim closes, unless there's a session |
| The tray app isn't copying our package into the sim | The copy would be cut off halfway |

A host who's still waiting for their crew, before preflight has ended, stays in their session when they close the sim. So their update waits until they leave it.

The tray app's own window holds nothing back. If it's open, it closes, and the tray app comes back as an icon only (from the code).

## What the pilot can press

**In the tray app's window:**

- **Check now** checks, and downloads what it finds, whether the sim is running or not.
- **Install now** installs at once and opens the window again. It can be clicked only with the sim closed and no session, when a downloaded version installs by itself anyway, so few pilots will ever need it.

While something holds the update, Install now is grayed out beside the reason: "Version 1.0.3 is available. It installs once the sim is closed.", or "once you leave your session."

**In the EFB app,** Dual Input's app on the tablet in the sim's cockpit, a pilot outside a session gets **Install and restart**, which closes the sim, installs, and starts the sim again. It's in [the Settings tab](../decisions/what-does-the-settings-tab-hold.md#dual-input), and [the header](../decisions/why-does-the-header-show-only-what-needs-the-pilot.md#the-pill-and-its-rows) points there. Two other buttons do the same when a new version is out:

- **Restart the sim to update,** where [a join was refused](../decisions/what-does-the-session-tab-show-before-a-session.md#each-refusal) because this pilot is behind the host.
- **Restart the sim,** where [our package is from another version](../decisions/what-does-the-efb-app-show-without-the-core.md#another-version-asks-to-restart-the-sim), if an update is already downloaded.

## Install and restart, step by step

1. The EFB app asks "Restart the sim?", since this ends any flight.
2. The tray app downloads the new version if it hasn't yet. If the check finds nothing, or the check or the download fails, it stops here and the sim stays open.
3. It asks the sim to close, as the window's own close button does, and waits up to 2 minutes.
4. It tells the core to quit, if it's still running, and makes the swap.
5. The new tray app puts the new package in place, then starts the sim: through Steam, or for the Microsoft Store edition, through Windows.

If the sim hasn't closed after 2 minutes, the tray app stops waiting. The update then installs whenever the sim does close, and the sim isn't started again. If the pilot starts the sim before the tray app does, it leaves it at that.

In a session, the tray app refuses the whole thing, whatever asked for it.

## The swap

1. The tray app starts Update.exe and exits.
2. Update.exe waits for that, stops anything still running from Dual Input's folder, and swaps the folder with our programs for the new one. A small progress window of Velopack's shows meanwhile.
3. It starts the new tray app, which copies [the new package](how-does-our-package-get-into-community.md) into the sim's Community folder.

The programs keep their paths, so [the firewall rule](how-does-dual-input-get-its-firewall-rule.md) goes on matching. The pilot's settings and recordings are in another folder, which an update doesn't touch. What happens if a swap fails halfway is in [what Velopack costs us](../decisions/why-does-dual-input-install-with-velopack.md#what-it-costs-us).

Velopack can also install a waiting version by itself as the app starts. We turned that off (`set_auto_apply_on_startup(false)` in `main.rs`), since a tray app can start in the middle of a flight. Ours finds the waiting version as it starts, and holds it back like any other.

## How long it takes

Our budget is 30 seconds, from the moment nothing holds the update back to the new tray app running.

| | Took |
| --- | --- |
| Downloading a delta of about 3 MB and building the release from it | 1s from a folder on the same PC, 2s over the internet |
| From the sim's process ending to the new tray app running, with the new package in place | About 1s |
| Install and restart, from the click to the sim's process running again | 20s, of which the sim took 13s to close |

All but the 2 seconds are from the Steam edition of the sim on our development machine, Windows 11, on 2026-11-10, with the releases in a local folder (`experiments/areas/install/results/2026-11-10-release-cases.txt`). The core had already exited when the sim's process ended, and the pilot had nothing to answer. The 2 seconds are from a session over the internet on 2026-11-12. There, the downloaded version waited through the session and a restart of the tray app, and installed in the same second that the sim closed (`experiments/areas/install/results/2026-11-12-flight-with-friends-desktop-log.txt`).

## What hasn't been tried

[An item](../items/try-the-rest-of-installing-and-updating.md) has these to try.

- **A host who's behind,** alone in their session with an update waiting, who closes the sim. The tray app's window should say that the session holds the update, and it should install once they leave (from the code).
- **A delta between two releases published on GitHub.** We've found no record of one. Reading in Velopack's code that it works for a pilot up to 10 releases behind is all we have. The tray app's log on any pilot's PC that has updated would show it.
- **A sim that's slow to close, or that asks the pilot something first.**
- **The Microsoft Store edition,** both closing it and starting it.
- **Steam refusing to start the sim again,** because [a program the sim started is still running](../findings/why-wont-steam-start-the-sim-after-it-closes.md).
- **A pilot who starts the sim during the swap.** Nothing guards against it. The sim would load the old package beside a new core, and the EFB app would ask for a restart of the sim.

## For a developer

- **To try an update,** set `desktop.update-feed` in the data folder's `settings.json` to a folder, or an address, with releases that `vpk pack` made.
- **A tray app that Velopack didn't install,** such as a development build, neither updates nor copies the package.
- **The bench,** `node tools/bench.ts desktop-app`, covers a check, a failed check, waiting while the sim runs, and the download starting as it closes. It covers neither a finished download, since its feed has no file behind the new version, nor the swap, since its Update.exe is a stand-in.
- **The log** is `%APPDATA%\DualInput\app\desktop.log`. An update reads "version X is out", "version X is downloaded, and waits to install", then "installing version X". A check that finds nothing says "no newer release is out".

## History

- 2026-11-03: Every check downloaded what it found at once, with the sim running too.
- 2026-10-25: An open window of the tray app kept a core running, which held an update back until the pilot closed the window.
