---
title: Can a program take a picture of the sim's window?
about: [sim]
date: 2026-10-30
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1, "MSFS 2024, version not noted, on 2026-10-30"]
code: [experiments/tools/shot.mjs, experiments/tools/capture.mjs, experiments/areas/avatars/p24-figure.mjs]
---

Yes, with the sim in a window, and even with other windows in front of it. But a picture can show a person's name or the path of their home folder, so look at each one before you share it.

Our test programs take pictures so that we can judge a run afterward, and the pilot only has to point the view.

## Two ways

- **Copy it from the screen,** with the sim in front. On 2026-10-03, a test program in the Baron 58P took 97 pictures over 7 runs with .NET's `Graphics.CopyFromScreen`. It called `SetProcessDPIAware` first, to work in the screen's real pixels. Every picture had the window's full 2401 by 1360 pixels, and none came back black: their average brightness ran from 69 to 151 out of 255.
- **Have the window draw itself,** with Windows' `PrintWindow` and `PW_RENDERFULLCONTENT`. That [works with the sim behind other windows](why-does-a-picture-of-the-sim-read-too-bright.md#what-else-makes-a-picture-wrong), where a copy of the screen shows whatever is in front. We've used it since 2026-10-30.

The pictures are good enough to measure from. In one of those runs, the head of a figure we drew moved about 3mm at a time, and in the pictures it [moved 1.3 to 1.8 pixels at each step](what-can-a-model-of-our-own-do-in-the-sim.md). Their colors are right only [with the sim's HDR off](why-does-a-picture-of-the-sim-read-too-bright.md).

## What a picture can give away

- **The home folder's path:** Developer Mode's Project Editor shows it in its title bar, at the top of the sim's window.
- **A person's name:** the 58P's GTN, its GPS unit, shows on its start screen who its license is registered to.
- **Other windows,** when it's a copy of the screen with something in front of the sim.

Cutting off the top 100 pixels takes care of the first, and only of that one.

## The tools

- **`experiments/tools/shot.mjs`** takes a picture. It copies the screen when the sim is in front, and otherwise has the window draw itself. With the sim minimized it saves nothing. It cuts off the top 100 pixels and saves a JPEG 1,200 pixels wide, about 120 KB, where a full picture as PNG was about 5.9 MB.
- **`experiments/tools/capture.mjs`** records video of a part of the window, for what changes from one frame to the next. It needs the sim in front, `ffmpeg`, and an NVIDIA graphics card.

## Not known

Whether either way works with the sim in exclusive fullscreen. We expected a copy of the screen to come back black there, and never tried.

## Where to check

The seven `p24-figure-2026-10-03-*.txt` in `experiments/areas/avatars/results/` list every picture with its size and brightness.

## History

- 2026-10-30: The sim had to be in front, with nothing over it, because we only copied the screen. That day `PrintWindow` drew the sim while other windows covered it.
