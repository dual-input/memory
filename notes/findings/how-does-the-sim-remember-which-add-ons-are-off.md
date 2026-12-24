---
title: How does the sim remember which add-ons are off?
about: [sim/packages]
date: 2026-10-18
evidence: read in files
seen_on: [MSFS 2024 1.9.18.0]
code: [experiments/areas/install/results/2026-10-18-windows-and-msfs-facts.txt]
---

In a file named `Content.xml`, in the pilot's profile folder, `%APPDATA%\Microsoft Flight Simulator 2024\<profile folder>\`. It has a line for each [package](../../parts/sim/packages.md) the sim has seen, with its name and one of three states: `Activated`, `UserDisabled` for one the pilot turned off, and `SystemDisabled`.

It's the place to look when a pilot has Dual Input installed and the sim doesn't show it. Nothing of ours reads the file.

## How to read it

- **An add-on goes by its folder's name,** in lowercase, after `communityfs24-` or `communityfs20-`. Ours should be `communityfs24-dualinput` or `communityfs20-dualinput`. Both prefixes turned up for add-ons in `Community` and in `Community2024`, so the prefix doesn't say which folder one is in.
- **An add-on that's listed may be long gone.** The file keeps lines for folders deleted long ago.
- **There's an old copy one folder up,** in `%APPDATA%\Microsoft Flight Simulator 2024\` itself. On our PC, that one was last written in June 2025, and the one in the profile folder two days before we looked.

## What isn't known

- **Whether an add-on marked `UserDisabled` is really left out.** The sim's documentation says it reads `Content.xml` to learn which packages are enabled ([Virtual File System Information](https://docs.flightsimulator.com/msfs2024/retail/devmode/menus/tools_info/virtual-file-system/virtual-file-system-information/)). We haven't tried it. Turning one off in the sim, starting it again, and looking for what the add-on does would settle it.
- **What gets the state `SystemDisabled`.**

## Where to check

`experiments/areas/install/results/2026-10-18-windows-and-msfs-facts.txt`, under Q10, read on our development machine, whose file had 1,771 lines.
