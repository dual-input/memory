---
title: Why does one Dual Input program run from the pilot's login?
about: [tray-app]
date: 2026-10-25
rests_on: [what-does-the-tray-app-cost-a-pc]
code: [src/apps/desktop/src/main.rs, src/apps/desktop/src/jobs.rs, src/apps/desktop/src/jobs/keeper.rs]
---

Because some of Dual Input's work has to happen before the sim starts or after it closes, when nothing else of ours is running. The tray app does it, as an icon in the Windows tray. It's one program because the first design, a window and a second program beside it called the watcher, needed files and messages only to keep the two in step.

We decided this on 2026-10-18 (decision 050 of the old record).

## Why anything runs from login

- **The core has to be up before the aircraft loads.** The core is the program that runs the shared flight, which pilots know as the Dual Input service. We found no way for anything of ours inside the sim to start a program, and the sim's own list of programs to start with it came too late for some aircraft ([why the core starts with every sim run](why-does-the-core-start-with-every-sim-run.md)).
- **An update can go in only while the sim is closed,** since the sim reads add-ons only as it starts, and our own programs have to stop for it ([how an update arrives](../how-it-works/how-does-an-update-arrive.md)).
- **Our package has to be in the Community folder before the sim starts,** for the same reason ([how it gets there](../how-it-works/how-does-our-package-get-into-community.md)).
- **A crashed core has to come back even with the sim closed.** A pilot whose sim closed while the others fly on is still in the session.

It's on at first, and the pilot can turn it off. What they lose is in the docs, in [What runs on your PC](https://docs.dualinput.app/pilots/what-runs-on-your-pc#the-tray-app).

## What the watcher was

A small program that was to start with Windows and do these jobs, beside a desktop app that the pilot opened when they wanted it. It was only ever a design. Splitting the work in two had a price:

- **A file for each fact that crossed.** The watcher had no connection to the core. To warn only pilots who had flown lately about a waiting update, it needed the date of their last session, and the core, which knew it, might not be running. So the core was to write the date to a file (decision 015).
- **A way of its own to ask the core to quit.**
- **A relay for the update's state,** since the watcher would find and install updates while the apps showed them.

One program shows its own state, and sends the core the same Quit any of our apps could.

| The watcher's job | Who does it today |
| --- | --- |
| Start the core with the sim, and again after a crash | The tray app ([how](../how-it-works/how-does-the-tray-app-keep-the-core-running.md)) |
| Find and install updates | The tray app |
| Keep our copy of BlurPage, one of the sim's menu files, in step with the sim's | Nobody. The copy [ships in our package](why-does-our-package-ship-a-copy-of-the-sims-blurpage.md), so no PC has to make it |
| Warn, as the sim loads, that an update is waiting | Nobody. Windows [holds back most notifications while a game runs](../findings/does-windows-show-a-notification-while-the-sim-runs.md), so few pilots would have seen it. With it went the date of the last session |

## What it was chosen over

| | Memory with no window open |
| --- | --- |
| A watcher beside the desktop app | 1.0 MB, for a bare tray icon in Rust |
| One program that hides its window when the pilot closes it | 72.3 MB, once the window has been opened |
| **One program that destroys its window** | 2.2 MB before the first window, 3.7 MB after |

These are bare test programs ([the measurements](why-is-the-tray-app-built-with-tauri.md)). So one program costs a few MB more than the watcher would have, all day. The finished tray app is [measured too](../findings/what-does-the-tray-app-cost-a-pc.md).

## What it costs

- **If the tray app ends, nothing starts it again** until the pilot next logs in or opens it, and the sim then runs without Dual Input. That's why [Quit asks first](what-does-the-tray-app-show-a-pilot.md#quit-asks-first), and why a crash in one of its tasks isn't made to end the whole program, as [it is in the core](why-does-a-panic-end-the-core.md).
- **Something of ours is always running,** and a pilot who rarely flies with others may ask why. Its window [answers that](what-does-the-tray-app-show-a-pilot.md).

## History

- 2026-10-25: An open window of the tray app also started a core and kept it running, and a running core holds back an update. Every screen that needs the core had just moved to [the EFB app](why-is-the-efb-app-dual-inputs-one-full-window.md), so the window no longer needed one.
- 2026-10-18: The watcher was to do these jobs, and read what it needed from files the core wrote (decisions 002, 003, and 015).
