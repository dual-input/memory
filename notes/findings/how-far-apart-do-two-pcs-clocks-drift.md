---
title: How far apart do two PCs' clocks drift?
about: [architecture/network]
date: 2026-10-11
evidence: measured
seen_on: [three wired home PCs on Windows, 2026-10-10]
---

By up to 39 ppm, or 3.4s a day. Of three home PCs we measured, one PC's counter ran 13.4 ppm slow and another's 25.8 ppm fast, so those two part by 39 ppm (arithmetic). The counter here is `QueryPerformanceCounter`, the Windows clock that every time in a message between Dual Input's cores is counted on.

That's why a core keeps estimating each other PC's offset once a second, rather than once at the start of a session ([how a core estimates another PC's clock](../how-it-works/how-does-a-core-estimate-another-pcs-clock.md)).

## How it was measured

p03, the probe we ran across two friends' home networks and ours on 2026-10-10, also timed each PC's counter against our droplets in New York and Frankfurt, whose clocks chrony keeps on true time. Every so often, the tester on each PC made eight exchanges with each droplet, 50ms apart, each stamped on both ends. The analysis kept the shortest round trip of each eight, which bounds the offset most tightly, and fitted a line through those over the whole run (`experiments/areas/network/p03-home-networks/common/src/clocksync.rs` and `analyze/analyze.mjs`). The line's slope is how fast the counter runs against true time, and the spread around it is the scatter.

All three PCs were wired. The runs lasted 35 minutes on our PC, 43 minutes on the friend's near Frankfurt, and 3.5 hours on the friend's near New York, whose copy went on running after its test.

| PC | Its counter against the droplets | Scatter | Windows Time | Its system clock |
| --- | --- | --- | --- | --- |
| Friend near New York | 13.4 ppm slow | 223µs and 249µs | Running | 184ms to 187ms behind, and moving with its counter |
| Friend near Frankfurt | Within 0.33 ppm | 95µs and 211µs | Running | 63ms to 66ms behind, and moving 23 ppm against the droplets while its counter held |
| Ours | 25.6 ppm to 25.8 ppm fast | 147µs and 149µs | Not running | 14.5s behind, and moving with its counter |

- **Each PC's rate came out the same against both droplets,** to within 0.5 ppm, so the droplets agreed with each other and the figures are the PCs'.
- **The peer on our PC, which served the friends' runs, saw the same counter over 4.6 hours:** 26.0 ppm fast against both droplets. That puts our PC and the friend near New York 39.5 ppm apart, which still rounds to 39 ppm and 3.4s a day.
- **The scatter, 95µs to 249µs,** is how far single estimates strayed from the line, through the shortest of each eight exchanges over a home connection.

### The system clocks

A PC's system clock, the one Windows shows, did no better as a shared time. Ours, with Windows Time off, sat 14.5s behind true time and drifted with its counter. The friends' two, with Windows Time on, sat tens to hundreds of milliseconds behind. The friend near Frankfurt's moved 23 ppm against the droplets while its counter held still, since Windows adjusts that clock and not the counter. This is part of why every stamp is on the counter: it never jumps or slews when Windows sets the time.

### A correction

The log entry for p03 first misquoted these figures. They were corrected on 2026-10-11 against p03's digest, and the figures here are the digest's.

## What it means

- **For an estimate 8s old:** a core estimates each other PC's offset from the best of its last 8 exchanges, one a second, so the one it uses can be up to 8s old. At 39 ppm, that's 0.3ms of drift (arithmetic), about the same as the scatter, and small beside the 400ms the following PC draws the flying aircraft behind.
- **For an estimate made once:** at 3.4s a day, an offset estimated at a session's start would be about 0.28s off two hours later (arithmetic), which is why the estimate never stops.
- **Before this, we only knew the worst case:** two PCs whose crystals sit 50 ppm off in opposite directions part by about 8.6s a day, before Windows compensates at start. Three wired PCs is a small sample, so a pilot's PC could still sit outside 13.4 ppm slow to 25.8 ppm fast. The estimate copes with any of these rates, since it never stops.

## Evidence

- p03: `experiments/areas/network/p03-home-networks/`, and its results in `experiments/areas/network/results/p03-home-networks-2026-10-10/`. `analysis/digest.txt` holds the clock lines: each run's "clock vs" each droplet, with the counter's rate, its scatter, and its span in seconds, the system clock's rate and offset, and whether Windows Time ran.
