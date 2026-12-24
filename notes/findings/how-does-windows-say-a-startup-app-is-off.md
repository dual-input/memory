---
title: How does Windows say a startup app is turned off?
about: [tray-app]
date: 2026-11-02
evidence: measured
seen_on: [Windows 11 Pro 10.0.26200]
code: [src/apps/desktop/src/start_with_windows.rs, src/apps/desktop/src/jobs.rs]
---

With a registry entry of its own, apart from the one that starts the program, whose first byte is odd when the app is off. A program that's already running isn't told, so it has to read the entry again to notice.

This matters for Dual Input's tray app, the small program that starts with Windows and gets the rest of Dual Input ready for the sim. A pilot can turn it off in Windows Settings, under Apps, Startup, or in Task Manager, which shows the same list.

## Where Windows keeps it

Both are under `HKCU\Software\Microsoft\Windows\CurrentVersion`, in the pilot's own part of the registry:

- **`Run`** holds the command that starts the program, which the program writes itself. Ours is named `Dual Input`.
- **`Explorer\StartupApproved\Run`** holds the pilot's choice, under the same name, in 12 bytes that Windows writes.

Turning an app off leaves its command in `Run` in place. And when a program deletes its command, the pilot's choice stays behind.

## What Windows writes

| Entry | First bytes | The rest | Seen |
| --- | --- | --- | --- |
| Turned off on the Startup apps page | `01 00 00 00` | The time it was turned off | Ours, flipped by hand, 2026-11-02 |
| Turned back on there | `00 00 00 00` | Zeros | The same |
| On, for other programs | `02 00 00 00` | Zeros | On our development machine, 2026-10-18 |
| Off, for another program | `03 00 00 00` | The time it was turned off | The same, one entry |
| No entry at all | | | Two programs in `Run`, the same day |

Microsoft doesn't document the format. So the rule we use is a reading of these: an odd first byte is off, and an even one, or no entry, is on. It fits every entry we've seen.

## A running program hears nothing

At first the tray app read the entry only as it started. Turned off on the Startup apps page, it went on saying it was on, and noticed only once it was started again.

## What the tray app does with it

- **It reads both entries every 5 seconds.** The EFB app and the tray app's window send a pilot to that page to turn it back on, and without this they'd come back to a switch that still said off. With it, a tray app that was already running reported the change. The reads cost [under 1ms of CPU a minute](what-does-the-tray-app-cost-a-pc.md#cpu).
- **It never writes the pilot's choice.** A program that wrote "on" there would override them. So with the app off in Windows, our Start with Windows switch shows off, can't be moved, and says "Turned off in Windows. Turn it back on in Settings, under Apps, Startup."
- **It counts a command only if it starts this very program.** A developer's build may have written `Run` for itself, from a folder that's since gone.

`state` in `src/apps/desktop/src/start_with_windows.rs` decides between on, off, and off in Windows, and a test there holds the bytes we saw.

## What isn't known

- **Whether a reinstall stays off.** Uninstalling deletes our command, and the pilot's choice most likely stays, so Dual Input installed again would start out turned off in Windows (inference). Turning it off there, uninstalling, and installing again would tell.
- **Windows 10,** which we haven't tried.
- **Other first bytes.** One of Windows' own entries, for all accounts on the PC, began with `06`, and we don't know what that means.

## Where to check

The entries of 2026-10-18 are in `experiments/areas/install/results/2026-10-18-windows-and-msfs-facts.txt`, under Q2. The flip of 2026-11-02 left no file of its own, only the bytes in the test.
