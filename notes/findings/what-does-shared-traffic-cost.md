---
title: What does shared traffic cost?
about: [traffic]
date: 2026-11-16
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, Black Square Baron 58P, BeyondATC, our fork of FS Copilot]
code: [src/features/traffic/routines/src/lib.rs, src/features/traffic/core/src/host.rs, tools/bench/scenarios/traffic.ts]
---

Mostly frame rate, in every sim that shows it: about 0.06ms a frame for each aircraft, or 12 of 45 frames a second for 132 of them. What Dual Input adds on top is small, on the PC and on the connection.

One pilot in a session can share their AI traffic, the other aircraft that the sim or an add-on flies around them. Every other pilot's sim then shows a copy of each ([how](../how-it-works/how-does-a-pc-show-another-pilots-traffic.md)).

| What | How much |
| --- | --- |
| The sim, drawing 132 copies | 44.7 to 32.5 frames a second |
| Dual Input, moving 25 copies | About 0.02ms a frame |
| The connection, for about 145 aircraft | About 3KB a second to each other pilot |
| The sharing pilot's PC, reading them all | Under 1ms for each answer from the sim |
| A pilot who joins, until 150 copies are asked for | Under half a second |

## The frame rate

These are from our fork of FS Copilot, another developer's shared-cockpit app, on one PC on 2026-09-06:

| In the sim | Frames a second | Worked out, for each object |
| --- | --- | --- |
| No traffic | 44.7 | |
| 73 aircraft of BeyondATC, an air traffic control app that adds its own | 38.0 | 0.05ms |
| 132 copies | 32.5 | 0.06ms |

**An aircraft costs about the same whoever moves it,** since the price is in drawing it. So sharing traffic costs the others about what it costs the pilot who shares, and fewer aircraft in the traffic add-on helps everyone.

**Our own sessions don't add to this.** On 2026-11-15, the sim ran at 30.9 frames a second with about 105 copies and 29.8 with none, and a day later at about 30 either way. It was most likely held at 30, which hides what the copies take.

**Still open:** what Dual Input's own copies cost, and whether one far away costs as much as one at the next gate. Our fork's 132 stood 2 NM off. To settle both, compare the same view with and without copies, near and far, with the frame rate not limited.

## Moving the copies

`Traffic` is the routine in Dual Input's module, inside the sim, that moves the copies in every frame. It may take 0.1ms (100µs) a frame with 25 copies moving, a few more than the 22 that moved in the busiest of our fork's recordings, and it stays well inside that. We timed it on 2026-11-16, over stretches of 300 frames. Each cell has the usual frame (the median), then the slow ones (the 99th percentile):

| Copies | Working out where they belong | Writing it |
| --- | --- | --- |
| 25, all taxiing | 5.6µs, 8.4µs | 16.4µs, 24.8µs |
| Real traffic: about 136, of which 19 moved | 22.6µs, 29.6µs | 19.6µs, 30.1µs |
| Both together | 28.7µs, 40.3µs | 37.2µs, 59.2µs |

So 25 moving copies take about 22µs in a usual frame and about 33µs in a slow one.

- **A parked copy costs almost nothing,** about 0.15µs, since nothing is written for it. A moving one takes about 0.22µs, and each value written another 0.22µs.
- **At the most Dual Input shares, 500 objects,** with 50 of them moving, it would be about 120µs in a usual frame. That's worked out, not measured. p04, the probe below, would settle it with a replay of 500.
- **The whole module took 55µs to 100µs** in a usual frame with copies, and 33µs with none. Its other routines take 15µs to 23µs of that, and [vary by themselves](how-long-does-our-modules-update-take-with-lead-or-follow.md).

The real traffic is a recording our fork made at San Francisco, replayed by a stand-in for the sharing pilot's sim.

## Between the PCs

- **For 144 to 152 objects: 2.6KB to 3.3KB a second. For 247 to 277: 4.1KB to 7.1KB.** That's about 20 bytes a second for each, most of which are parked. It was measured at San Francisco on 2026-11-15, with the sim's own traffic and BeyondATC's.
- **It goes to each other pilot separately,** so with two others the sharing pilot sends twice that.
- **Sending only what changed saves most of it.** In our fork's recordings, a fifth of the readings were worth sending, which made 1.8KB a second out of 8.3KB for about 130 aircraft ([how one is picked](../how-it-works/how-does-one-pilots-traffic-reach-the-others.md#what-makes-a-reading-worth-sending)).

Dual Input counts only the aircraft's movements here. What each aircraft is, sent once, and what the network wraps around every packet come on top.

## Reading the traffic

The core, the Dual Input program on each pilot's PC, asks the sharing pilot's sim for every aircraft twice a second.

- **In the sim,** all the answers were in after 13ms to 45ms, averaged over each 30 seconds, with 144 to 277 objects, and no round of them was ever incomplete.
- **In our tests without the sim,** with 851 objects, as around London Heathrow, each answer took the core under 1ms. Of those, 700 were gate signs, which it reads and never sends.

[Does the core's loop keep up with a busy flight?](does-the-cores-loop-keep-up-with-a-busy-flight.md) has the core's work as a whole at Heathrow. It was measured before traffic was built, so the sim's answers were in it, but nothing worked on them yet.

## When a pilot joins

In our tests with real cores and a stand-in for the sim, 150 copies were created:

- **6ms to 7ms after the pilot entered the flight,** when their PC already knew the aircraft. The limit is 5 seconds.
- **323ms to 432ms after the connection came up,** when they were already in the flight. The limit is 500ms. Most of it is waiting for the next reading, which comes every 500ms.

The stand-in creates an aircraft at once, and the real sim doesn't: one took 5.5ms. Nobody has timed 150 of them there. To settle it, note when a pilot enters the flight and when the last copy shows, in a session with traffic on.

## Memory, and a crash

With about 105 copies, the core held 84MB of memory, in a build made for debugging.

The sim crashed once, on 2026-11-15, before anything was shared and about a minute after BeyondATC's first aircraft. Nothing in our log ties it to Dual Input, and it didn't happen again.

## Where to check

- **Moving the copies:** `experiments/areas/traffic-atc/results/p04-traffic-parts-2026-11-16-18-34-27.ndjson`, made by `experiments/areas/traffic-atc/p04-traffic-time`, whose patch times each part of the module. The second row is the recording with its parked aircraft held still, "held whole" there.
- **The connection, the answers in the sim, the memory, and the crash:** `p03-sim-session-2026-11-15.txt`, beside it. The core logs the same line, `traffic's stats as the traffic host`, every 30 seconds.
- **The tests without the sim:** `node tools/bench.ts traffic`, which prints each time against its limit. All of them passed on 2026-11-16.
- **Our fork:** its `record/traffic-atc/docs/build/log.md`, under "Baseline: BeyondATC's own traffic scores 0.56", "Jitter measured, not eyeballed", and "The change gate".
- **One create in the sim:** `experiments/areas/traffic-atc/results/2026-10-17-sdk-and-probes.txt`, section B.

## History

- 2026-11-16: Moving about 105 copies was thought to take 60µs a frame with 2 to 4 of them moving, which nobody could explain. The recording had 19 moving, most of them too far away for that count, and the stand-in for the sharing pilot's sim was slowly turning 30 parked ones, so those were written in every frame too.
- 2026-11-15: It took about 85µs in a usual frame and 120µs in a slow one, because every value of a moving copy was written in every frame. Now only the ones that changed are.
