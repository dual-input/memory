---
title: Does Windows show a notification while the sim runs?
about: [tray-app]
date: 2026-10-18
evidence: documented
seen_on: ["Microsoft's support and developer pages, 2026-10-18"]
---

Probably not, going by Microsoft's own pages: Windows holds most notifications back while a game is running or a program fills the screen. We haven't tried it with the sim. So Dual Input sends no Windows notifications, and tells the pilot what they need to know inside the sim.

We looked because the tray app, the small program that runs from login and installs our updates, was going to warn a pilot as the sim loads that an update is waiting.

## What Microsoft says

- **Windows goes quiet by itself.** Its do not disturb setting turns on by default while the pilot plays a game, uses a program in full screen, or duplicates their display ([when Windows turns notifications off](https://support.microsoft.com/en-us/windows/turn-off-notifications-in-windows-during-certain-times-81ed1b25-809b-741d-549c-7696474d15d3)). A pilot can change each of these.
- **What's held back goes to the notification center,** the list that opens from the clock, without showing on the screen. Alarms, reminders, and apps the pilot has picked still show ([notifications and do not disturb](https://support.microsoft.com/en-us/windows/experience/notifications-and-do-not-disturb-in-windows)).

A program can send two kinds, and they fare differently:

| | A toast, the full kind | A balloon, the simple kind a tray icon sends |
| --- | --- | --- |
| **Afterwards** | Stays in the notification center | On Windows 11, gone once it has timed out ([Shell_NotifyIcon](https://learn.microsoft.com/en-us/windows/win32/api/shellapi/nf-shellapi-shell_notifyiconw)) |
| **Past do not disturb, when the pilot hasn't picked the app** | Only if it's marked urgent and the pilot allows that ([the toast's settings](https://learn.microsoft.com/en-us/uwp/schemas/tiles/toastschema/element-toast)) | We found no way |
| **What it takes to send one** | The program has to be registered with Windows under an ID, through [its Start menu shortcut](https://learn.microsoft.com/en-us/windows/win32/shell/enable-desktop-toast-with-appusermodelid) or the Windows App SDK | A tray icon |

A program can ask Windows whether something fills the screen, with [`SHQueryUserNotificationState`](https://learn.microsoft.com/en-us/windows/win32/api/shellapi/nf-shellapi-shqueryusernotificationstate). We don't know whether the answer covers do not disturb.

## What we haven't measured

- Whether Windows counts MSFS 2024 as a game, and a sim in a borderless window as full screen.
- Whether do not disturb still turns on by default in Windows 11 25H2. Microsoft's page describes it under its older name, focus assist.
- Whether a balloon that's held back shows later, goes to the notification center, or is lost.

Sending one toast and one balloon with the sim in front, on a PC with Windows' own settings, would settle all three.

## What Dual Input does instead

On 2026-10-18 we dropped the warning, since few pilots would have seen it. It would seldom have been needed either: [an update installs by itself](../how-it-works/how-does-an-update-arrive.md) while the sim is closed, so one is still waiting at a start of the sim only if a session held it back, or the sim started before the download was done.

A pilot hears of a waiting update where they're looking:

- In the EFB app, Dual Input's app on the tablet in the sim's cockpit: its [header](../decisions/why-does-the-header-show-only-what-needs-the-pilot.md#the-pill-and-its-rows) and its [Settings tab](../decisions/what-does-the-settings-tab-hold.md#dual-input).
- When a join is refused because the two pilots' versions differ, which [says who is behind](../decisions/what-does-the-session-tab-show-before-a-session.md#each-refusal).

What a pilot has to see during a flight, such as who has control, shows on [the banner](../decisions/which-notifications-show-on-the-banner.md), our own panel on the sim's screen, which Windows has no say in.

## Where to check

Microsoft's words, with each page's address, are under Q5 in `experiments/areas/install/results/2026-10-18-windows-and-msfs-facts.txt`. That the tray app sends no notifications is from its code, read on 2026-12-24.
