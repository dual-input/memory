---
title: What does a following PC do with a sample?
about: [flight-model]
date: 2026-11-11
code: [src/features/flight-model/core/src/lib.rs, src/platform/network/src/slewed.rs, src/platform/routine-host/src/lib.rs]
---

It drops every sample that may not be the pilot flying's newest. It moves the rest onto its own clock and hands them to `Follow`, the routine in Dual Input's module inside the sim that places the aircraft.

A sample is one reading of the flying aircraft, stamped with the moment it was read. It holds the aircraft's position, attitude, and speeds, its control surfaces, and its toe brakes. The PC of the pilot flying sends about 20 a second, each under 90 bytes, to every other PC in the session whose link to it is up. Those whose pilots are in the flight are the following PCs. [How a following PC draws the aircraft](how-does-a-following-pc-draw-the-aircraft.md) covers what `Follow` does with them.

## Which samples it drops

- **All of them while it isn't running `Follow`.** That's whenever its own pilot holds control, or isn't in the flight, for example at the main menu or in another aircraft. So a pilot who's out of the flight never has their aircraft frozen and moved.
- **Any from a sender other than the pilot flying it follows.** A sample says nothing about who has control. Only the pilot flying's PC sends samples, so the sender tells. This drops an old pilot flying's late samples after control passes. It also drops a new pilot flying's samples that arrive before the session's news that control passed, since only the session can change control. The next sample after that news replaces each one dropped.
- **Any whose stamp is no later than the newest it took** since `Follow` started, such as a repeat or a late arrival.
- **All of them until the network has a clock offset for the sender** (see below). On the bench, two cores on one PC that linked and entered the flight within 0.2s took their first sample about 2s after the link came up (2026-11-11). An offset needs this PC's heartbeat to come back in one of the other PC's heartbeats, and each PC sends one a second, so it can take two of them.

One case gets through. A sample delayed across two handovers that give control back to its sender passes both checks, and can draw one point of the path from the past. We accepted that on 2026-10-23 rather than carry who has control in every sample.

`Follow` also leaves out a sample no newer than the newest it holds, since a sample out of order would draw the aircraft backward. It keeps at most 64 samples. At 20 a second, the 400ms it draws behind needs 8.

## How it moves a stamp onto its own clock

Every PC stamps times in microseconds on its own Windows performance counter. A stamp is taken as the aircraft is read, not as the sample arrives, so the network's jitter stays out of the path. In a test on 2026-10-09, a value our module set was read through SimConnect and stamped as it arrived. At the 99th percentile it came 2.90ms after the frame that set it, and once 193ms after, which would put a point 15m off the path at 150 kt.

Two PCs' counters stand an offset apart, and that offset drifts: three home PCs' counters parted by up to 39 parts per million, about 3.4s a day. The network estimates each sender's offset from one timed exchange a second. The following PC subtracts the offset from each stamp, so the stamp says when, by this PC's counter, the pilot flying's aircraft was there.

It doesn't use the network's estimate directly, though:

- **Each time `Follow` starts**, it takes the network's estimate as it stands.
- **After that, it moves toward the estimate by at most 5ms a second.** A step in the estimate, as when the connection moves from a direct path to a relay, then slows or speeds the drawn aircraft by at most 0.5%. It doesn't move the aircraft in one frame: a 10ms step taken at once would move it 0.8m at 150 kt. A 30ms step is fully taken up after 6 seconds.

Each sample goes to `Follow` with its new stamp, with the delay to draw behind (400ms), and with whether `Follow` eases in at its start, which [a pilot entering the flight](where-does-a-joiners-aircraft-go-as-they-enter-the-flight.md) doesn't. The delay comes with every sample, so that a later delay that changes with the connection would only need the core changed. The core is Dual Input's main program on each PC.

## The clock inside the sim

`Follow` draws by the module's own estimate of the core's counter. Every slot the core writes for a routine carries the core's counter at that moment. The module keeps the largest difference it has seen between that counter and its own clock, which counts the same ticks. Each write reaches the module a little after it's made, so the estimate falls short by the shortest such delay. That shortfall is the same for every stamp, so drawing can't see it.

With the module's clock 12s behind the core's, the estimate 10 seconds after the first slot was within 2ms of where it stood after 2 hours (the routine host's own test, 2026-11-11). On the flying PC, `Lead`, the routine that reads the aircraft, stamps by the same kind of estimate, so each sample's stamp is on the flying core's counter.

The core writes `Follow`'s slot for each sample, and again every 200ms to keep the routine running. On the bench that was 251 writes in 10 seconds.

## In a playback

[A playback of the profile extension's recorder](how-does-a-playback-fly-the-recorded-path.md) feeds `Follow` the recorded samples at their recorded times. They came from this PC, so they're on its counter already. Each moves on by how long after the recording the playback runs, with no clock offset. The first one is handled differently, as [where a joiner's aircraft goes](where-does-a-joiners-aircraft-go-as-they-enter-the-flight.md) explains.

## Where to check

- The tests `a_sample_is_dropped_from_another_sender_with_an_old_stamp_or_before_an_offset` and `a_samples_stamp_moves_onto_this_cores_counter_with_the_delay` in `src/features/flight-model/core/src/lib.rs`.
- The test `a_30ms_step_reaches_the_applied_offset_within_6s_and_never_at_once` in `src/platform/network/src/slewed.rs`.
- The bench's scenario, `node tools/bench.ts flight-model`, whose `budget:` lines carry the figures.
