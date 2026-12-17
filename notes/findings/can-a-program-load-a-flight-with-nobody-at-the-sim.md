---
title: Can a program load a flight with nobody at the sim?
about: [sim/loading, sim/simconnect]
date: 2026-10-01
evidence: measured
seen_on: [MSFS 2024 1.8.16.0 (12.2.282174.999), node-simconnect 4.2.0]
code: [experiments/areas/aircraft/run.mjs, experiments/areas/aircraft/p01-flight-load.mjs]
---

It can load one, but not run unattended: `SimConnect_FlightLoad` loads a saved flight, with any aircraft in it, from inside another flight, and the sim crashed on 5 of about 30 such loads. So we stopped trying to answer questions about aircraft in long runs with nobody watching. A question gets answered when a design needs it, with the harness in `experiments/areas/aircraft/` and that one aircraft alone.

The plan had been for a harness to answer the 108 questions marked `run` in `experiments/areas/aircraft/questions.tsv` by loading each aircraft from a `.FLT` flight file in turn, which we expected to take a few hours. At this crash rate it would have taken days.

## The loads that worked

On 2026-10-01, p01 loaded the A2A PA-24 Comanche, then the Fenix A321, then the PA-24 again, each from a flight file and from inside the flight before. Each reached the file's position, title, and livery within 1.8 to 3.9s of the call, and stopped changing its values within 3 to 27s. A file that names another aircraft than the one loaded works too.

## The crashes

All five were exception 0xc0000005, 10 to 16s after a `FlightLoad`, around the point where the sim starts the flight (its `FLIGHT_START` step):

- The Fenix A320 starting at a gate crashed both times, at the same place in `FlightSimulator2024.exe`, so the harness then skipped that load.
- One followed a load of the same aircraft that was already loaded, one a restore of an aircraft's saved files while the sim ran, and one a load right after the harness's own probes.
- Loading a neutral aircraft between any two loads, keeping quiet through each load until 10s after the flight started, and restoring files only with the sim closed didn't stop them.

On 2026-10-16 a one-off load from the main menu crashed the sim with the same exception, on version 1.9.18.0, with none of these guards.

## What else it showed

- Nobody at the sim also means nobody to move the camera, and the harness couldn't: set to 3, `A:CAMERA STATE` went back to 2 within 30ms, with ChasePlane, an add-on that drives the camera, running.
- The harness backed up each aircraft's saved files before its loads and restored them with the sim closed, and every restore matched byte for byte.

What the loads found in the PA-24 is in [What do the PA-24's switches move?](what-do-the-pa-24s-switches-move.md) More on loading is under [loading](../../parts/sim/loading.md).

## Where to check

The crashes are listed one per line in `experiments/areas/aircraft/results/crashes.tsv`, with the Windows log's line for each. p01's loads are in `p01-flight-load-2026-10-01-17-29-57.txt`, and the harness's runs in the `run-*-2026-10-01-*.txt` files, in the same folder.
