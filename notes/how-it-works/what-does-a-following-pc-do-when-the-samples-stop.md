---
title: What does a following PC do when the samples stop?
about: [flight-model]
date: 2026-11-12
code: [src/features/flight-model/routines/src/follow.rs, src/features/flight-model/routines/src/tests.rs]
---

It carries the aircraft on along its last path for up to 2 seconds, then holds it still in the air, frozen. When samples come back, it eases the aircraft back onto the path over 3 seconds, unless it's over 1km off, when it puts it there at once.

On every PC but the pilot flying's, `Follow`, a routine in Dual Input's module inside the sim, [draws the aircraft 400ms behind the samples](how-does-a-following-pc-draw-the-aircraft.md) the pilot flying's PC sends, about 20 a second. A gap is any stretch where it has no sample newer than the time it draws. That might be a lost packet, the connection moving from a direct path to a relay, or a link that's down.

## Through the gap

- **One lost sample changes nothing.** The two samples around it are 100ms apart instead of 50, and the aircraft is drawn between them as usual. Nothing is carried, and nothing eases.
- **Past the newest sample, it carries the aircraft on** along the straight line through the last two samples, for up to 2 seconds past the newest's time. It keeps the newest sample's attitude, velocities, and control positions. In a standard-rate turn at 150 kt, 2 seconds of carrying strays about 8m from the path. Carrying along the line rather than by the velocities keeps a raised [simulation rate](../../parts/sim/time-and-pause.md), where the velocities alone would leave the aircraft behind.
- **After 2 seconds, it holds the aircraft** where the carry ended. It stays frozen, and `Follow` goes on writing the last velocities, since a frozen aircraft that isn't given them works out speeds of its own.

We picked 2 seconds because a dead direct path gives way to the relay 2 seconds after it dies.

## As the samples come back

Whenever the place `Follow` would draw can jump from the frame before, it eases instead of jumping. That happens when a sample is old enough to draw from again, and when a carry goes on from a newer sample than the frame before's.

It works out where the aircraft would be now if it went on as its last two frames moved it. The difference between that and where the samples say it belongs is a correction. `Follow` adds the correction to each pose it writes, and shrinks it along a straight line to nothing over 3 seconds. So the aircraft slides back onto the path at one steady speed, never jumping.

A correction over 1km is written at once instead, as after a long gap, since easing 1km in 3 seconds would slide the aircraft far faster than it flies.

### When they come back all at once

A relay may hold a cut PC's packets back and hand them over together, so the samples of the whole gap arrive in one go, each already older than the time `Follow` draws. The bench's relay does this. Before 2026-11-11, `Follow` carried on from the newest of them and put the aircraft back on the path in one frame: a step at 1,183 m/s where it flew at 77. Now a carry that goes on from a newer sample counts as a jump too, and eases like the rest.

### When every sample is ahead

If every sample `Follow` holds is still ahead of the time it draws, it holds the aircraft where it last put it until one is old enough. That would happen if more samples than it keeps arrive with stamps seconds ahead, as when two PCs' clocks disagree. Before 2026-11-11, it took that for its first frames, and sent the aircraft back to where it was when `Follow` started.

## A paused pilot flying

The pilot flying's PC sends no fresh samples while their sim is paused, if the module there doesn't run in a pause, which nobody has measured. So that PC's core keeps repeating the last sample every 50ms once 100ms go by with no new one, and stamps each one 50ms later than the one before. A following aircraft then holds still and is never carried on. Once the pause ends, it goes on from where it held with no jump. [Time and pause](../../parts/sim/time-and-pause.md) covers the sim's kinds of pause.

## How long a 2-second cut took

On the bench on 2026-11-12, the connection to the relay was cut for 2 seconds, and the following aircraft was back within 5m of its path 7.5 seconds after the cut began. That's the 2-second cut, plus about 2 seconds before the samples came back, plus the 3-second ease, plus the half second the test takes to check.

The samples came back late because the connection sends again only at its next probe of the silent path. Its probes come at intervals that double, so the samples can come back about 2 seconds after a 2-second cut ends. The times fit that, but nobody has checked it against the network library's timers.

The test had first checked at a fixed 6 seconds, and failed on a quiet PC, with the aircraft 14.69m, 69.01m, and 9.23m off in three runs. It had passed the day before with other programs running. It now waits until the aircraft is back within 5m, asserts that takes under 9 seconds, and then checks it stays on the path. With that, the scenario passed 7 of 7.

In a test of the routine on a straight path with a 2-second gap, the aircraft never strayed more than 5cm, since the line through the last two samples is the path itself. Each frame's step stayed within 20% of the frame's distance at that speed.

## Where to check

- In `src/features/flight-model/routines/src/tests.rs`: `one_lost_sample_is_neither_carried_nor_eased`, `the_2s_move_to_the_relay_is_carried_then_eased_back_without_a_jump`, `a_20s_gap_is_carried_2s_then_held_frozen_and_written_at_once_when_samples_return`, `a_pf_in_the_pause_menu_has_the_aircraft_hold_and_never_carry`, `samples_that_waited_out_a_gap_and_arrive_together_are_eased_onto_with_no_jump`, and `samples_all_ahead_of_the_frames_time_hold_the_aircraft_where_it_was`.
- The bench runs of 2026-11-12, in `experiments/areas/flight-model/results/`: `2026-11-12-stage-16-bench-at-the-close.txt` and the three `2026-11-12-stage-16-bench-flight-model-*-rerun.txt`, the third with the test changed.

## History

- 2026-11-11: `Follow` eased only when a sample became old enough to draw from again. Samples of a gap that arrived together made the aircraft jump back onto the path in one frame, and samples all ahead of the frame's time sent it back to where `Follow` started.
