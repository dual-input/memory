---
title: How does our module know the core's time?
about: [flight-model]
date: 2026-11-11
code: [src/platform/routine-host/src/lib.rs, src/platform/routine-host/src/tests.rs, src/sim-package/wasm-module/src/lib.rs, src/platform/sim-service/src/module.rs]
---

Every time the core writes to one of the module's slots, it puts its own clock's time in the slot's header, and the module compares that with its own clock. The largest difference it has seen is its estimate of how far the core's clock is from its own. Adding it to its own clock gives the core's time, which every routine in the module runs on.

The core is Dual Input's main program on each pilot's PC, and the module is the part of Dual Input that runs inside the sim, in WebAssembly. Each feature's work in the sim is a routine of the module, such as `Lead`, which reads the flying aircraft, and `Follow`, which places a following one. The core feeds each routine through a slot, a piece of shared memory the sim keeps, and writes each one again every 200ms while it runs.

## Why the module needs it

The flight model draws a following aircraft by the times in its samples, so both ends need them on one clock. With the module on the core's clock, `Lead`'s stamps on the flying PC are already in the core's time, and the samples the following PC's core hands `Follow` are too. The core never has to estimate the module's clock, and nothing in the core converts a time on the way in or out.

The core already writes every slot at least every 200ms, so the module gets a fresh comparison five times a second at no extra cost.

## How it works

- **The core's side.** Each slot's header carries the core's clock at the write, in µs. It's the time of the input the core was handling when it wrote, rather than a fresh reading, so a replay of a recording writes the same bytes.
- **The module's side.** Once each sim frame, the module collects the slots the core wrote since the last frame, then reads WASI's monotonic clock, the clock WebAssembly gives it, in µs. For each header that arrived, it takes the core's time less its own. The largest of these since the module started is its offset.
- **The time a routine sees** is the module's clock plus that offset, as `Frame::now`. Before the first header, it's the module's clock alone, but no routine runs before its first slot write, which brings one.

Taking the largest works because every write reaches the module after it was made. Each comparison comes out short by however long that write took to arrive, so the largest is the one that took least time, and the estimate climbs toward the true offset without ever passing it.

It stays short by however long the quickest write took to arrive, which hasn't been measured on its own. That moves every time on the PC by the same amount, so neither `Lead`'s stamps nor `Follow`'s drawing can see it. It does add to the 400ms a following pilot sees the aircraft behind: the following PC's shortfall, less the flying PC's.

## Why it holds for a whole run of the sim

WASI's monotonic clock counts the same ticks as Windows' performance counter, the clock every time in the core is on. One constant offset fit all 1,476 messages a test module echoed back through a 299-second flight, with any drift within ±33 parts per million (measured on 2026-10-09). The two clocks run at exactly the same rate, so one offset holds as long as the module runs. That covers a flight load, during which no header arrives for many seconds.

When the module starts again, as the sim may do after a sign-in, it starts with no offset and takes a new one from the next header. So it doesn't matter where WASI's clock counts from.

## How soon it settles

Within 2ms of where it ends up, 10 seconds after the first header. A test in the routine host checks this with the module's clock 12 seconds behind the core's, and with write delays drawn from the round trips of 2026-10-09's flight: 10.2ms at least, 16.6ms at the median, and 44.6ms at most. In the same test, the estimate stays put through 90 seconds with no header, as in a flight load, and the offset after 2 hours is within 2ms of the one at 10 seconds, never past the true one.

Two cores on one PC, as on the bench, share one counter. There the following aircraft stayed within 0.01m of the flying one's path 400ms before, but the stand-in sim hands a write to the module at once, so the shortfall doesn't show.

## In the code

`Host::written` in `src/platform/routine-host/src/lib.rs` takes each header's offset and keeps the largest, and `Host::frame` adds it to the clock. The test is `the_offset_settles_within_2ms_in_10s_and_holds_for_2_hours` in `tests.rs` beside it. `clock_us` in `src/sim-package/wasm-module/src/lib.rs` reads WASI's clock after the slots' writes are collected, and the core writes `counter` into each header in `write_slot` in `src/platform/sim-service/src/module.rs`.
