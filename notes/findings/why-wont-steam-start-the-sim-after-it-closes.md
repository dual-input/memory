---
title: Why won't Steam start the sim after it closes?
about: [sim, aircraft/fenix-a320]
date: 2026-11-02
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, Steam's edition, with fnx-aircraft-320 installed, its version not recorded, in the Black Square Baron 58P]
code: [src/apps/desktop/src/jobs/sim.rs, experiments/areas/product/p31-tool-cost/sim.ts]
---

Because a program the sim started was still running after the sim had quit. With the [Fenix A320](../../parts/aircraft/fenix-a320.md)'s package installed, the sim starts Fenix's `FenixBootstrapper.exe`, and on 2026-11-02 that program outlived the sim. Until it was killed, Steam refused every launch of the sim.

The Fenix A320 is an airliner add-on whose systems run in programs of Fenix's own beside the sim. The bootstrapper is one of them, started whether or not a flight uses the Fenix.

## Why Steam refuses

Steam counts a game as running while any process of it lives, and won't launch it again until they've all ended. A later run of ours showed how it says so: on 2026-11-18, a launch sent seconds after the sim quit was answered in Steam's `logs\console_log.txt` with `WaitingPrevProcess`, then `AppError_16`, while FlowShare, another program the sim starts on that PC, still ran (`experiments/areas/product/p31-tool-cost/sim.ts`). So it isn't the Fenix alone: anything the sim starts that stays behind does it.

## What we do about it

- **The probes that start the sim with nobody at it** end what an earlier sim left before each launch: every process the sim was seen to start, whatever still names the quit sim as its parent, and a list of leftovers known by name, `FenixBootstrapper` and FlowShare among them (`endLeftovers` in `experiments/areas/product/p31-tool-cost/sim.ts`).
- **By hand,** end `FenixBootstrapper.exe` in Task Manager once the sim has quit, and Steam starts it again.

Dual Input's own Restart the sim and Install and restart, in the EFB app, have the tray app ask the sim to close, and once its process has ended, start it again through Steam (`src/apps/desktop/src/jobs/sim.rs`). They end nothing the sim left running, so on a PC with the Fenix installed, Steam may refuse that launch too. No run has tried that yet.

## Left open

Whether the bootstrapper outlives every sim or only some, how long it stays if left alone, and whether a newer Fenix still does it.
