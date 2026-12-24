---
title: Why is a time in a message microseconds on the sender's clock?
about: [flight-model, architecture/messages]
date: 2026-10-17
rests_on: []
code: [src/apps/core/src/clock.rs, src/platform/network/src/clock.rs, src/platform/network/src/slewed.rs]
---

Because that clock never jumps, whole microseconds are fine enough for any frame rate, and a time taken when the value is read leaves the network's delays out of it. Every PC keeps an estimate of how far each other PC's clock is from its own, so it can read their times.

That's the rule for every time in a message between Dual Input's programs. A stamp, the moment a value was read, is a whole number of µs on Windows' performance counter, `QueryPerformanceCounter`, on the PC that read it, converted from the counter's ticks through `QueryPerformanceFrequency`. A span, how long something took, is also a whole number of µs, whatever clock measured it. No frame count goes between PCs, and the wall-clock time appears only where a person reads it.

We decided this on 2026-10-09. How a PC estimates another's clock followed on 2026-10-11, and how the module inside the sim stamps on 2026-10-17.

## Where the flight model uses it

[The flight model](../../parts/flight-model.md) draws the pilot flying's aircraft by these stamps, more than anything else does:

1. On the flying PC, `Lead` [stamps each reading](../how-it-works/how-does-the-flying-pc-read-its-aircraft.md) with the time of the sim frame it read it in, on the core's counter, which [the module keeps an estimate of](../how-it-works/how-does-our-module-know-the-cores-time.md).
2. The following PC's core moves each stamp onto its own counter, through its estimate of the flying PC's offset.
3. `Follow` draws the aircraft at its own time less 400ms. So the following pilot sees it 400ms behind the pilot flying, however long each sample took on the way.

## What it was chosen over

**For the clock:**

- **The wall clock, in UTC.** A time on it jumps when Windows sets the clock.
- **A frame count.** Each sim runs its own frames, so a frame on one PC names no moment on another.
- **The performance counter, which we chose.** It counts from the PC's start, reads the same in every program, never goes backward, and ignores changes to the system clock. So a core that restarts goes on along the timeline it left. A PC that restarts begins a new one, unless Windows' Fast Startup carries the counter over, which we haven't tested. Two PCs' counters do drift apart: three home PCs' ran from 13.4 parts per million slow to 25.8 fast, so two could part by 39 ppm, 3.4 seconds a day. That's why a PC can't use one estimate of another's clock for long.

**For the unit:**

- **Whole milliseconds.** A time rounds by up to 1ms, a quarter of a frame at 240 frames a second.
- **Whole microseconds, which we chose.** A time rounds by under 1µs, and counted from the PC's start it fits exactly in a JavaScript number for about 285 years. The one catch: ticks times 1,000,000 outgrows a 64-bit number after about 10.7 days of the PC running at 10 MHz, so the conversion runs in 128 bits.

**For when a value is stamped:**

- **As its message arrives, or as it's parsed.** Positions stamped as they arrived carried the network's jitter into the paths in an earlier traffic project of ours, and fsc-editor, another, found values stamped as they were parsed landing 0 to 3ms apart, in the order they were parsed.
- **As it's read, by whatever reads it, which we chose.** It keeps the network and the order of parsing out of the times a path is drawn along.

Not everything can read the counter. A page inside the sim can't, so the core stamps its messages as they arrive, the nearest it can get, and a page that needs a span measures it on its own clock and sends the span. How long a page's message takes to reach the core isn't measured. The core stamps the values it asks the sim for through SimConnect as they arrive too. The module inside the sim can read a clock that counts the same ticks, so it stamps on that, brought onto the core's timeline.

## How a PC reads another's stamps

That's the network's part, which we decided on 2026-10-11. Each core's heartbeat, which it sends to every other core once a second, carries a clock exchange: four stamps, two on each PC. From each exchange, the receiver works out the offset as NTP, the Network Time Protocol, does, and keeps the one with the shortest round trip of the last 8. When a PC's core restarts, its count of restarts goes up, and the estimate for it starts afresh, since its timeline may have changed.

When we tested three PCs' counters against our own servers this way, the estimates scattered by 95 to 249µs, and at 39 ppm an estimate 8 seconds old is off by only 0.3ms.

## What it costs

- **A lopsided connection skews the estimate.** NTP's sum assumes both directions take equal time, so it's off by half the difference between them, and a relayed connection can make that larger. The estimate can also step when the connection moves between a direct path and a relay. A following PC moves the offset it applies toward a new estimate by at most 5ms a second, so the aircraft it draws slows or speeds by at most 0.5% rather than jumping. A 10ms step taken at once would move the aircraft 0.8m at 150 kt.
- **The first sample waits for an estimate.** A following PC drops samples until it has one, which can take about 2 seconds after the two PCs link up, since an exchange needs one PC's heartbeat to come back in the other's, and each goes once a second.
- **Every clock in Dual Input converts the same way.** The core, its helper program, and two tools each have a copy of the 128-bit conversion, which have to change together.

## In the code

`now` in `src/apps/core/src/clock.rs` is the core's clock. The estimate is `Offset` in `src/platform/network/src/clock.rs`, and the 5ms a second is `Slewed` in `slewed.rs` beside it.
