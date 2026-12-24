---
title: How fast does a value cross between a module and a program?
about: [sim/simconnect, architecture/in-the-sim]
date: 2026-10-09
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999]
code: [experiments/areas/architecture/p08-flight.mjs, experiments/areas/architecture/flight/client/src/main.rs, experiments/areas/architecture/flight/module/src/lib.rs, experiments/areas/architecture/p03-rust-module.mjs]
---

There and back in about 17ms in a flight, and in under 45ms every time. While a flight loads it can take almost 3 seconds, and before the main menu far longer. The way back is quickest through a data slot: the same value sent as a variable came about 2ms after it.

The module here is code that runs inside the sim, compiled to WebAssembly, and the program runs outside it. A data slot is a named block of memory the sim keeps for the two to share, up to 8,192 bytes. The SDK calls it a client data area. A variable is one of the sim's `L:` variables, a single named number that any module or program can read and set. The program reaches both through [SimConnect](../../parts/sim/simconnect.md), the sim's interface for outside programs.

## The round trip

On 2026-10-09, through a whole run of the sim and a flight in the PA-24, a program wrote a number and the time into a slot every 200ms. The module looked at the slot each time the sim updated it, and wrote the number back into a second slot in the same update. The time is from the program's write to its getting the number back:

| When | Round trips | Quickest | Median | 95 of 100 within | Slowest |
| --- | --- | --- | --- | --- | --- |
| In the flight, for 299 seconds | 1,476 | 10.2ms | 16.6ms | 22.1ms | 44.6ms |
| From the sim's first reply to Ready to fly | Not counted apart | | | | 2.8s |
| Written before the sim's first reply | 178 | | | | 37.6s |

**Nothing was lost.** All 2,432 writes came back, even the 178 made [while the sim was still booting](when-can-a-program-connect-as-the-sim-boots.md). 180 of them, made 200ms apart, reached the module in a single frame, and each came back, so a write doesn't replace the one before it.

**Part of the time is waiting for the module's turn.** It ran 89 times a second in the flight, so a write waits up to 11ms before the module can see it.

**A load is a long gap.** Anything a module does on the program's word has to stand several seconds without hearing from it.

## A slot or a variable

The module also set an `L:` variable to the same number in the same update, and the program asked SimConnect for that variable on every frame it changed. In all 718 pairs, the slot's came first:

| The variable came after the slot by | |
| --- | --- |
| At least | 1.14ms |
| Median | 1.79ms |
| 95 of 100 within | 2.56ms |
| At most, once | 193ms |

So speed is no reason to avoid variables. A slot's advantage is that it carries many values together, all from the same moment.

## What clock a module can stamp by

WASI's monotonic clock, which a module reads with `clock_time_get`. It counts the same ticks as Windows' performance counter, `QueryPerformanceCounter`, in steps of 100ns, so its times can be compared with a program's.

- **The two start from different points,** so a program and a module need the difference between them. The module's zero was about 12 seconds after Steam was asked to start the sim.
- **One difference holds for the whole flight.** A single offset fitted all 1,476 round trips, with any drift within 33 parts per million over the 299 seconds.
- **Its realtime clock** gives the time of day, also in steps of 100ns.
- **Adding up the frame times the sim hands the module isn't a clock.** Over the same 299 seconds the sum ran 36 parts per million fast.

Dual Input's core feeds [its routines in the sim](../how-it-works/how-does-our-module-run-a-features-routine.md) through slots, and [the module works out the core's time](../how-it-works/how-does-our-module-know-the-cores-time.md) from the stamps in them.

## What isn't known

- **How long each way takes on its own.** We have only the round trip. With both clocks on the same ticks, and the offset taken from the quickest trips, the recording could give a close estimate.
- **What held one variable back for 193ms.** It happened once. A longer run that also logs the sim's frame times would show whether a slow frame did it.
- **Other aircraft, and a second load in one run of the sim.** Only the PA-24, loaded once, has been timed. `p08-flight.mjs` is written for that one load, and changing it to take a heavy airliner and two loads would cover both.
- **What sets the clock's zero.** Reading the clock in two modules, or before and after a module is loaded again, would tell whether it's the sim's start or the module's.

## Where to check

- **The flight:** `experiments/areas/architecture/results/p08-flight-2026-10-09-17-12-31.txt` for the slot against the variable, and the `.ndjson` beside it for the flight's round trips and the clock. The `.txt` takes the round trips and the clock over the whole run, boot and load included. That's why it gives 12.9s for 95 of 100, and a drift of −911 parts per million, which is only the late answers.
- **A first try, at the main menu:** `experiments/areas/architecture/results/p03-rust-module-2026-10-08-18-04-12.txt`. The module ran 136 times a second there, and a number was back when the program looked, half a second later.

[What a Rust module for the sim needs](what-does-a-rust-module-for-the-sim-need.md) is about getting such a module to run at all.
