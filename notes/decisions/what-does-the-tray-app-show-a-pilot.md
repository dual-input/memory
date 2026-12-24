---
title: What does the tray app show a pilot, and why?
about: [tray-app]
date: 2026-11-17
rests_on: [what-does-the-tray-app-cost-a-pc, how-does-windows-say-a-startup-app-is-off]
code: [src/apps/desktop/src/main.rs, src/apps/desktop/src/screens.rs, src/apps/desktop/src/usage.rs, src/platform/desktop-shell/src/window.tsx, src/platform/desktop-shell/src/usage-chart.tsx, src/platform/desktop-shell/src/usage.ts]
---

An icon in the Windows tray with a short menu, and one small window, made for a pilot who asks why this program is always running. The tray app runs from the pilot's login, starts the rest of Dual Input when the sim starts, and installs its updates. Everything a pilot flies with is in the EFB app, [Dual Input's one full window](why-is-the-efb-app-dual-inputs-one-full-window.md), so the tray app shows only what it takes of the PC, what it does, and what quitting it would cost.

## The tray's menu

A left click on the icon opens the window. A right click opens a menu:

- **"Using 3 MB RAM, 0.004% CPU"**, the tray app's own figures, renewed each minute. Clicking it opens the window.
- **Settings…**, which opens the window too.
- **Quit**, which [asks first](#quit-asks-first).

The window's title says "Dual Input Tray App", and the EFB app calls it "Dual Input's tray app". The taskbar and the Start menu say only "Dual Input".

## The window

From top to bottom:

1. **What it takes of the PC**, over the last 24 hours ([below](#the-figures)).
2. **"What does this do?"**: it starts the Dual Input service with the sim, installs updates while the sim is closed, and brings the service back if it crashes.
3. **Start with Windows**, a switch. Turned off, it warns what the pilot loses, in the same words as [the EFB app's Settings tab](what-does-the-settings-tab-hold.md#dual-input). If the pilot turned it off [in Windows' own list](../findings/how-does-windows-say-a-startup-app-is-off.md), the switch can't move, and says where to turn it back on.
4. **The version**, with [the update's state](../how-it-works/how-does-an-update-arrive.md), and Check now or Install now. It says so while a check runs, since a pilot who opened the window and saw nothing might end our programs to start one.

Right after an install, the window shows [the welcome](what-does-the-welcome-show-a-new-pilot.md) instead.

## The figures

| Box | Its number | What it counts | What a dot marks |
| --- | --- | --- | --- |
| Memory | The average | The private working set, Task Manager's Memory column | The window opened |
| CPU | The average | A share of all the PC's cores, as Task Manager's CPU column has it | The window opened |
| Network | The total | The size of the updates it downloaded | An update downloaded |

Each box draws a line over the last 24 hours by the clock, from one sample a minute, with a gap where the tray app wasn't running. Pointing at the line shows that moment's number.

- **They leave out the core,** the Dual Input service. A pilot gives a flight whatever it needs, and is asking about the program that's always there. The core's use in a flight would also have skewed the average.
- **They count the window itself.** Windows' browser engine draws it, in processes of its own, so memory jumps while the window is open, and the line ends in a spike for as long as the pilot looks at it. A window that showed less than Task Manager would read as a lie to the pilot it's meant to reassure.
- **CPU below 0.1% shows its first digit that isn't 0,** such as 0.004%. At one decimal, an idle tray app read 0.0%, which looks stuck.
- **A flat line sits low.** Each chart reaches up to at least 20 MB, 1% of CPU, or 1 MB downloaded, so a few MB don't fill the box.

The samples go to `%APPDATA%\DualInput\app\usage.jsonl`, which holds two days at most, and only an open window reads them. Holding them in memory would have added to the very thing being measured.

The network figure is a little under what crossed. It leaves out the checks for updates, and when a partial download fails and the whole release comes instead, it counts only the partial one.

## Quit asks first

Quit in the menu doesn't quit. The window turns to "Quit Dual Input?", with the figures, "What does this do?" folded away, and in red what quitting costs at that moment:

| When | It says |
| --- | --- |
| In a session | "You'll leave your session now, and the EFB app will stop working until you open Dual Input again from the Start menu." |
| The sim is running | "The EFB app will stop working until you open Dual Input again from the Start menu." |
| Otherwise | "Dual Input won't be ready for your next flight, or get updates, until you log in again or open it from the Start menu. Certain features may break on some aircraft." |

With Start with Windows off, the last one leaves out logging in again, since that wouldn't bring it back.

**Quit anyway** has the core leave the session and exit first, waiting at most 3 seconds, so the crew sees a pilot leave rather than a lost link. A quit in a shared flight on 2026-11-12 showed the crew just that. Then the tray app ends, until the pilot next logs in or opens it. **Keep running** closes the window.

It asks because the cost is easy to miss: the pilot is only closing a tray icon, and may find out at the next flight. Quit is nowhere else. We weighed one in the EFB app's Settings tab and left it out.

## How the window behaves

- **Closing it destroys it,** which [gives its memory back](why-is-the-tray-app-built-with-tauri.md#why-closing-the-window-destroys-it). The tray app runs on.
- **It draws its own title bar,** so the apps' dark look reaches the top.
- **It's as tall as what it shows,** and follows a list as it eases open. We expected the edge to jitter, and it looked smooth (by eye, on a debug build, 2026-11-04). It scrolls only on a screen too short for it, since a page that scrolled while it grew flashed a scrollbar and moved its text.
- **It appears only once the page knows its height,** so a pilot sees no white frame and no jump.

## What hasn't been checked

- **The memory figure on a release build.** It read 113.8 MB when Windows read 113.4 MB, 4 seconds apart, in one comparison on a debug build (2026-11-04). Opening an installed tray app's window beside Task Manager would settle it.
- **An older Windows that doesn't give the private working set.** There the figure is the memory the program has reserved, the nearest one Windows has. We've run on no such Windows.

## History

- 2026-11-17: CPU showed to one decimal at every size, so an idle tray app read 0.0%.
- 2026-11-04: Windows drew the window's title bar.
- 2026-11-03: The figures were to show the core's CPU and memory too.
