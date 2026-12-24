---
title: How much CPU does the core helper take?
about: [architecture/core/helper]
date: 2026-11-16
evidence: measured
seen_on: [MSFS 2024, Black Square Baron 58P, BeyondATC]
code: [tools/sim/core-helper.ts, tools/sim/desk/src/main.rs]
---

Under 2% of one CPU core through a session that shares ATC. The core helper is the small program the core starts for the pilot's keys, buttons, mouse, and sound, including capturing an ATC app's speech to send to the other pilots. On 2026-11-16, at KSFO in the Black Square Baron 58P, it took 1.44% of one core on average while it captured BeyondATC with take-control's binding and the figures' mouse both on, as in every session. That was over six readings of 10s, 1.52% at most, with the release helper. The budget has been under 2% since that day. Before it, it was 1%, which that session missed, so we raised it then. Its memory stays at about 4 MB, against a budget of 20 MB.

## How the pieces add up

At stage 6, at the desk on 2026-10-22 and in the sim on 2026-10-23, counting cycles:

| What the helper did | Of one core |
| --- | --- |
| The output device open, nothing playing | 0.25% to 0.27%, and 0.46% in one run of 2026-10-23 |
| Capturing a program that plays silence | 0.21% to 0.27%, since the helper encodes nothing below its gate |
| Capturing a continuous tone, in Opus's Voip mode | 1.36% to 1.52% |
| Capturing the same tone, in Opus's Audio mode | 0.67% |
| Playing that tone back, on top of capturing it | 0.22% to 0.32% |
| Capturing BeyondATC in the sim, in Voip mode | 2.59% on average over seven readings of 10s, 2.79% at most |

A tone never falls below the gate, so every frame is encoded, as in the longest ATC transmission. Voip mode's speech processing took about three times Audio mode's time, and a listener told neither from the original, so the helper moved to Audio mode ([which Opus setting](which-opus-setting-keeps-atc-clear-at-the-least-cpu.md)).

Capture and Voip encoding came to about 1% of a core from a probe's numbers: 0.26% to capture BeyondATC with no Opus at all, and 0.71% to encode it in Voip mode. So about 1.6% of the session's 2.59% came from elsewhere in the helper. The core log's entry for the day has 0.83% to encode, from a run whose output wasn't kept, which would leave about 1.5%. Its mouse want was on while the pilot moved around the sim, which makes it the likeliest, but that session didn't separate it (unverified).

At stage 20, on 2026-11-04, `node tools/sim/core-helper.ts` captured a tone at 0.49% alone, 0.70% with it played back too, and 1.08% with a binding and the mouse still on from earlier cases. So listening through Raw Input cost about 0.6% (inference, from those runs). That's why the budget is measured with a binding on, as every session keeps one.

## Its memory

Between 4.0 MB and 4.3 MB of private working set at the desk on 2026-10-22, and 4.2 MB in Audio mode on 2026-10-23, against 20 MB.

## How it's measured

In cycles: `QueryProcessCycleTime`, which counts a process's cycles exactly, against the CPU's time-stamp counter over the same 10s. That's `usage` in `tools/sim/desk/src/main.rs`, which also reads the private working set. `tools/sim/core-helper.ts` runs it at the desk, and `cpuOver` there runs it again and again through a session in the sim.

The first desk run read `GetProcessTimes`, which adds a whole 15.6ms clock tick at a time to whichever thread runs as the clock ticks. A helper that wakes many times a second for a few µs read anywhere from 0.31% to 1.25% of a core in three runs of the same capture: 0.31%, 0.47%, and 1.25%, each a multiple of 0.156%. Cycles gave steady readings.

The desk run checks capturing against 2%, and playing against 1%. The sim run prints its average without checking it, and its line still says "against 1%" (`tools/sim/core-helper.ts`).

## Evidence

- `experiments/areas/core/results/2026-10-22-stage-6-bench-and-desk.txt`: the desk's pieces, and the three `GetProcessTimes` readings.
- `experiments/areas/core/results/2026-10-23-stage-6-session.txt`: BeyondATC in Voip mode, the Audio mode desk run, and the probe's capture and encoding costs.
- `experiments/areas/core/results/2026-11-16-stage-18-helper-session.txt`: the 1.44%.
- Stage 20's figures are in `experiments/areas/control/results/2026-11-04-take-control-budget.txt`.
