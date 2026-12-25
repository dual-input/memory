---
title: What does Dual Input cost the sim's frame rate?
about: [architecture, figures]
date: 2026-11-20
evidence: measured
seen_on: [MSFS 2024 1.9.24.0, Black Square Baron 58P]
code: [experiments/areas/product/p31-tool-cost]
---

About 4 of 75 frames a second with its figures showing, and about 3 without them. That's 0.85ms and 0.51ms added to every frame. The figures are the simple people Dual Input draws where the pilots are, and they're off by default today, so the second number is the closer one for most pilots.

It comes from one PC, with the aircraft parked on a runway and two pilots in the session. Each number is the middle of four runs:

| Running beside the sim | Frames a second | Time for a frame | Added to each frame |
| --- | --- | --- | --- |
| Nothing | 75.3 | 13.18ms | |
| Dual Input, with figures | 70.8 | 14.03ms | 0.85ms |
| Dual Input, without figures | 72.5 | 13.69ms | 0.51ms |
| Our fork of FS Copilot | 73.7 | 13.48ms | 0.30ms |

The slowest frames, one in a hundred, grew a little more: by 1.19ms with figures, 0.94ms without, and 0.43ms with FS Copilot.

**At another frame rate** the loss is a different number of frames, since what's added is time. If 0.51ms held on a PC that runs at 60 frames a second, it would drop to about 58 (arithmetic). With a frame rate cap that the PC reaches easily, a pilot would see no difference.

## How much of it is the figures

About 0.34ms, for two of them: the pilot's own and the other pilot's.

That's close to the edge of what these runs can tell, but it fits what else we know. [One figure up close costs 0.064ms standing still and 0.105ms with every joint moving](how-does-the-sim-pick-a-models-level-of-detail.md#what-each-level-saves). Our module in the sim, which moves them, took 0.086ms a frame with two figures seated, for all its work, against 0.003ms before the session ([the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md), 2026-11-05, in Developer Mode, which may inflate it). Together, two figures should cost between 0.13ms and about 0.3ms (arithmetic).

**Not measured: figures that are switched off.** The runs without figures used a build that never creates them. The setting only hides them, and [their objects stay in the sim](../how-it-works/how-does-each-pc-draw-the-figures.md#which-figures-show). The same runs with the setting off would show whether a hidden figure costs anything.

## What isn't explained yet

Where the other 0.51ms goes. Two things are ruled out, as far as we can measure:

- **Our app and banner.** With the banner's panel closed and opened in turn, frames took 13.56ms and 13.60ms closed, and 13.59ms and 13.65ms open. The app was loaded, with the sim's tablet closed. Neither page ran any timed work worth counting. What the app costs while it's open on the tablet wasn't measured.
- **A file watcher that only the test ran.** Pausing it made no difference we could tell.

Those readings can't show anything under about 0.2ms. What's left is:

- **The panel bridge,** our script in the aircraft's cockpit panels, all 20 of them in this aircraft
- **Our module's work** in each frame
- **What the core asks of the sim.** The core is Dual Input's main program, which runs beside the sim
- **The second pilot,** who ran on the same PC for the test. Together with the relay and the server the test needed, that took 9.4% to 10.2% of one CPU core. In a real session, none of it runs on this PC

None of the first three can be switched off during a session. The same runs with one left out at a time, by a patch that's never committed, would show which it is. Running the second pilot on another PC would settle the last.

## CPU, memory, and network

| | Dual Input | Our fork of FS Copilot |
| --- | --- | --- |
| CPU, of one core | 3.8% | 8.2% |
| Memory | 75 MB | 323 MB |
| Sent to the other pilot | 8.5 to 8.9 KB/s | 3.2 KB/s |

Dual Input's CPU and memory are the core and its helper program. [The tray app](what-does-the-tray-app-cost-a-pc.md) didn't run, and adds little. Dual Input sent as much without the figures, since that build still sends the pilot's pose. It received 5.7 to 6.0 KB/s.

The PC itself was at 42% to 44% of its 16 logical cores in every run, with or without a tool.

## The comparison with FS Copilot

FS Copilot is another developer's app for sharing a cockpit, and we ran our own fork of it, so this says nothing about its newest release.

- **It costs the sim less.** Dual Input's frames were slower in all four rounds, by 0.28ms to 0.74ms. FS Copilot did it while watching about twice as many of the aircraft's controls and values, 475 against 224.
- **It draws no figures.** Compared without ours, the gap is about 0.2ms, which is too small to be sure of here.
- **Its program takes more CPU and memory,** but that's one program with its window open. Dual Input's window wasn't.
- **Its second pilot was lighter on the PC,** at 5.3% to 6.3% of one core with its relay, against 9.4% to 10.2% for ours with its relay and server.

Neither shared traffic or ATC audio in these runs.

## How far apart two equal runs can be

By 0.29ms with no tool running, and by up to 0.68ms with one. So Dual Input's 0.85ms is well clear of chance, and FS Copilot's 0.30ms and the figures' 0.34ms are only just.

Time for a frame in each run, in ms, and what each added to that round's run with nothing:

| Round | Nothing | FS Copilot | Dual Input | Dual Input, no figures |
| --- | --- | --- | --- | --- |
| 1 | 13.11 | 13.87 (+0.76) | 14.17 (+1.06) | 13.58 (+0.47) |
| 2, in reverse order | 13.06 | 13.53 (+0.47) | 14.27 (+1.21) | 13.93 (+0.87) |
| 3 | 13.25 | 13.19 (−0.06) | 13.88 (+0.63) | 13.55 (+0.30) |
| 4, in reverse order | 13.35 | 13.42 (+0.07) | 13.70 (+0.35) | 13.79 (+0.44) |

Everything cost more in the first two rounds than in the last two, and we don't know why. Two rounds the day before gave 0.97ms for Dual Input and 0.54ms for FS Copilot, with Dual Input always last and the runs with nothing 0.43ms apart.

## How it was measured

- **The PC:** our development machine, with an AMD Ryzen 7 7800X3D, at 3440x1440, with no frame rate cap and frame generation off. The CPU, not the graphics card, set the frame rate.
- **Each run** started the sim fresh with one tool's package installed, or none. It loaded the Baron on runway 14 at Seymour (SEGS) at noon, waited 30 seconds, and timed every frame for 5 minutes with nobody at the PC and the sim in focus. PresentMon 2.6.0 did the timing.
- **The order** was reversed every second round, so that a slow drift over the 3 hours or so falls on each tool alike.
- **The second pilot** was linked through a relay on the same PC. The measured PC hosted the session and was the one flying.
- **The versions:** Dual Input's release build at `fa505c5`, and our fork of FS Copilot at `172e480`. The app and banner were measured at `913f6ef`.

Two traps for whoever repeats it. With its display tracking on, PresentMon recorded none of the sim's frames. And Windows' own count of our network bytes disagreed with the relay's, for a reason we haven't found. The table has the relay's for Dual Input. For FS Copilot, the two agreed.

## What it doesn't cover

- **Other PCs and aircraft.** Every number is from one of each.
- **A real flight,** or a crew working switches, when both tools send more.
- **The PC of a pilot who isn't flying.** There, our module [places the aircraft in every frame](../how-it-works/how-does-a-following-pc-draw-the-aircraft.md).
- **Crews of three or more,** and [shared traffic](what-does-shared-traffic-cost.md), which has a cost of its own.

[What do many figures cost the frame rate?](what-do-many-figures-cost-the-frame-rate.md) has what a larger crowd would take.

## Evidence

All in `experiments/areas/product/results/` in Dual Input's repository:

- `p31-2026-11-20_13-12-29-report.md`: the 16 runs, with each run's JSON beside it
- `p31-2026-11-19_12-46-28-report.md`: the two rounds of the day before
- `p31-pages-2026-11-20-readings.txt`: the banner and the file watcher, with `p31-pages-look-*` and `p31-pages-meter-*` for what ran in the sim's pages

`experiments/areas/product/p31-tool-cost/procedure.md` says how to run it again.
