---
title: How much CPU does the network take?
about: [architecture/network]
date: 2026-10-22
evidence: measured
seen_on: [iroh 1.3.0, the bench's release builds on our development PC]
code: [tools/bench/scenarios/network-loss.ts]
---

About 2% of one CPU core for each pilot's core, under the busiest traffic we expect from a v1 session, on release builds. On the bench on 2026-10-22, two cores on one PC sent p06's busiest mix through the bench's local relay for 65s, about 121 one-off packets and 20 cockpit messages a second. The sending core used 1.87% of one CPU core in all, and the receiving core 2.04%.

The core is the Dual Input program on each pilot's PC, and the figure counts all of it: the network crate on the core's loop, the transport running iroh at its edge, and everything else a bench core runs. [How the network is tested](../how-it-works/how-is-the-network-tested.md) describes the bench, and p06's mix is in [do the newest-only slots change when packets arrive?](do-the-newest-only-slots-change-when-packets-arrive.md)

## The receiving core's loop

In its first minute of that run, the receiving core's loop took 9,255 inputs, about 154 a second, and was busy 0.09% of the time. An input waited in the loop's queue 13µs at p99 and 2.1ms at most, and none waited over 1ms.

## Debug builds

Debug builds of the bench core, which most of that day's runs used, took 5.9% to 8.9% of one CPU core for the same mix: 7.74% for the sender and 6.84% for the receiver in the first run, 8.88% and 5.94% in the second, and 7.86% and 6.04% in the bench's full run of 2026-10-23. A pilot runs a release build, so these only show how far a debug build sits above it.

## What it doesn't show

- The case reports these figures and fails on none of them. It checks only that the sender's busiest second through the relay stays under the relay's cap (`tools/bench/scenarios/network-loss.ts`).
- Both cores ran on one PC, through a relay on that PC, with no real network's loss or delay in between.
- The mix had no replay or catch-up beside it.

## Evidence

`experiments/areas/network/results/2026-10-22-stage-7-bench.txt`: run 3, on release builds, for the CPU and the receiving loop's stats, and runs 1, 2, and 6, on debug builds, for theirs.
