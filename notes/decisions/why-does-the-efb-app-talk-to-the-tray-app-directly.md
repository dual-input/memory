---
title: Why does the EFB app talk to the tray app directly?
about: [efb-app, tray-app]
date: 2026-10-25
rests_on: []
code: [src/platform/efb-shell/src/desktop-link.ts, src/apps/desktop/src/port.rs, src/engines/messages/src/desktop.rs, src/apps/desktop/src/main.rs]
---

The EFB app talks to the tray app directly, over a WebSocket on 127.0.0.1:47914, because what it needs from the tray app is the tray app's alone, and the core, the Dual Input service, can't carry it. The tray app finds and installs updates, holds the Windows Firewall rule, and decides whether Windows starts it at login, and its window [needs no core and holds no socket to one](why-is-the-efb-app-dual-inputs-one-full-window.md), so no core is there to pass any of it on. Every other link between Dual Input's programs still ends at the core, but for the `L:` variables through which the banner and the EFB app tell each other that the sim's window changed, that our app is on screen, and, with no core to carry it, that a notification was clicked.

A pilot sees what crosses in the EFB app: a new version in the header and on the Settings tab, the Windows Firewall row in the header with Fix, and Start with Windows on the Settings tab. The docs show the firewall's Fix in [Direct vs. Relay](https://docs.dualinput.app/pilots/direct-vs-relay), and what the tray app does in [What runs on your PC](https://docs.dualinput.app/pilots/what-runs-on-your-pc#the-tray-app).

## What crosses

The tray app sends each socket its whole state as it opens, and again each time it changes, as one JSON message (`DesktopState` in `src/engines/messages/src/desktop.rs`):

- **The update:** up to date, with when it last checked; checking; a new version found, downloading with how far, or downloaded; or failed, with the error.
- **The firewall:** whether Windows lets the core take connections.
- **Start with Windows:** on, off, or turned off in Windows' own list of startup apps, which only the pilot can undo there.

The EFB app may ask five things (`ToDesktop`), and nothing else: check for updates, install the update, restart the sim, fix the firewall rule, and turn Start with Windows on or off. Installing closes the sim, installs, and starts the sim again. Restarting the sim alone is what the EFB app's "Add-on version mismatch" screen asks for, so the sim loads the package this version of Dual Input wrote. Fix adds the rule with Windows' UAC prompt, as the welcome does after an install.

A message is at most 4 KB, and one that doesn't read as an ask is dropped, since it comes from a page of another version.

## Which pages it answers

Only a page that sends the sim's `Origin`, `coui://html_ui`, which every page we use in the sim sent (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-10-08, in the A2A PA-24). Any web page in a browser on this PC can open a socket to 127.0.0.1, so the tray app closes one with any other `Origin`, or with none, before it reads anything it sent. The core takes a socket with no `Origin`, since the tray app's own Quit comes that way, but only the EFB app has a reason to reach this port.

## With no tray app, or another program on the port

The EFB app tries the port again every 3s while it has no socket open. Until one opens, its state is empty, and the app shows no update, no firewall row, and no Start with Windows switch. A press that needs the tray app, such as Restart the sim, or Restart the sim to update when Host or Join is refused, shows "Dual Input's tray app isn't running. Open it from the Start menu."

If another program holds the port, the tray app logs it and runs without the server, and the EFB app shows the same as with no tray app, dropping anything it hears there that isn't JSON. That's how a developer's second tray app runs beside a pilot's. The bench gives its own tray app another port with the development setting `desktop.port`.

The port is fixed so the EFB app needs nothing to find it, and it sits below Windows' range of ports it hands out on its own. It's written twice, as `DESKTOP_PORT` in `src/engines/messages/src/desktop.rs` and in `src/platform/efb-shell/src/desktop-link.ts`, which change together.

## What it was chosen over

**Through the core,** as every link went before. The tray app would have held a socket to the core for facts the core has no use for, and the core would have to be running for a pilot to see an update.

No other way for the EFB app to find the tray app was weighed.

## What it costs

- **Another program on the port costs a pilot the update's notice**, the firewall row, and the switch, though no part of a session, since none of it is needed to fly.
- **Fix's UAC prompt opens on the desktop behind the sim**, which a pilot in VR can't see.
- **Whether the tray app can close and start the Microsoft Store edition of the sim is unverified.** The Steam edition closed on the tray app's window message, asking the pilot nothing, and started again through Steam (measured on MSFS 2024, 2026-11-10). A run that installs an update from the EFB app on a Store edition settles it.

## History

- 2026-10-25: No two of Dual Input's programs talked except through the core (decision 008 of the old record). Start with Windows joined the update and the firewall on this link as it was built.
