---
title: Why is the EFB app Dual Input's one full window?
about: [efb-app, tray-app]
date: 2026-10-25
rests_on: [what-does-an-efb-app-get-from-the-mouse-and-keyboard, which-of-the-sims-pages-can-make-the-world-maps-requests]
code: [src/platform/efb-shell/src/frame.tsx, src/platform/efb-shell/src/settings, src/platform/desktop-shell/src/window.tsx, src/apps/desktop/src/jobs/core.rs, src/engines/messages/src/clients.rs]
---

The EFB app holds every screen a pilot uses Dual Input through, because the sim's EFB, the tablet, opens with the Tab key in every flight and at the world map, so a pilot always has it, and a pilot in VR can reach it with the headset on. The tray app's window shows only its own screens.

The EFB app has hosting and joining, the crew, preflight and Go to, the button that takes control and its key, the settings, traffic, ATC audio, the figures, and the recordings. The tray app is the Tauri program that runs from login as an icon in the Windows tray. It starts the Dual Input service, the core, when the sim starts, keeps our package in the Community folder, and installs updates. Its window has three screens of its own: the main window, with what it costs the PC, Start with Windows, and the version; Quit's question; and the welcome after an install. None of them needs the core, so an open window keeps no core running.

How pilots meet the two is in the docs: [What runs on your PC](https://docs.dualinput.app/pilots/what-runs-on-your-pc) and [Install Dual Input](https://docs.dualinput.app/pilots/install-dual-input).

## What follows from it

- **Any client changes any setting.** The core keeps the settings, since it acts on them in a flight whatever app is open, and `clients.set-setting` changes one from any page that holds a socket to it. A rule on which app may change which would guard nothing, since each one only says for itself which app it is, and any add-on's page in the sim can connect. The Settings tab, and the tabs that hold their own feature's settings, use that one command.
- **Quit is only in the tray.** It's the session's command, so any client could send it, but only the tray offers it, through Quit's question in the window, whose Quit anyway sends it and ends the tray app. The core then leaves any session first, so the crew sees a pilot leave rather than lose their link. We weighed a Quit in the EFB app's Settings too, and left it out.
- **The tray app holds no socket to the core.** It opens one only to send Quit, finding the core through the port file the core writes, and waits up to 3s for its `bye` (`quit` in `src/apps/desktop/src/jobs/core.rs`).
- **Nothing in the EFB app brings the tray app forward**, and the core never starts the tray app's program, so a pilot opens its window only from the tray or the Start menu. An earlier build had a command for such a button, and the core started the tray app with `--data` for it; both came out.
- **Go to is offered only at Free flight's world map.** Go to, which the app labels Join, sets up a following pilot's flight at the pilot flying's spot. The EFB opens at the world map, so Join starts from that one page, and not from the main menu's home, which would have meant starting from whatever page the pilot was on. It runs through the core and our menu script, as from any client.
- **What the tray app holds reaches the EFB app over a port of its own**: the update, the firewall rule, and Start with Windows. The core can't carry them, since the tray app has no socket to it, so the two [talk directly](why-does-the-efb-app-talk-to-the-tray-app-directly.md).
- **The take-control key and the output device are set in the EFB app**, so outside a session the core's Windows helper runs only while the EFB app binds a key or lists the output devices.

## What it was chosen over

**Two full apps,** with the settings, hosting, and joining in the tray app's window as well as the sim, and the settings there alone. A pilot in VR would have had to set everything before putting the headset on, and Dual Input would have needed its screens twice.

## What it costs a pilot

- Hosting and joining wait until the sim is up. That costs little, since flying needs the sim anyway.
- Join works only at the world map, so a pilot already in a flight ends it first.
- Every setting but Start with Windows needs the sim running, since the EFB app is the only place to change the rest.
- A pilot looking for Quit or the tray app's window has to leave the sim for the Windows tray or the Start menu.

## How we know the EFB can carry it

- Inside an EFB app of ours, clicks, the wheel, hover, focus, and typing reached our elements (measured on MSFS 2024, 2026-10-25, `experiments/areas/interface/results/p19-efb-input-2026-10-25-12-28-43.txt` and the run before it, `p19-efb-input-2026-10-25-12-22-00.txt`).
- The tray app keeps Tauri for its few screens: a Rust tray app drawing them with egui held 61 MB to 67 MB more than its tray alone once its window closed, where Tauri's held 1.5 MB more (measured on our development machine, 2026-10-25, `experiments/areas/install/results/p02-egui-tray-2026-10-25-14-10-14.txt` and `p02-egui-tray-glow-2026-10-25-14-17-45.txt`).

## History

- 2026-10-25: Two full apps. The tray app's window was where a pilot changed the settings, before the headset went on, and the EFB app offered none (decision 016 of the old record). Who may change a setting had already moved to any client on 2026-10-17.
