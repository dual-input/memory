---
title: Why does a following aircraft trail by 400ms and ease over 3s?
about: [flight-model]
date: 2026-12-06
rests_on: []
code: [src/features/flight-model/core/src/lib.rs, src/features/flight-model/routines/src/follow.rs, src/platform/network/src/slewed.rs]
---

Because 400ms is long enough for almost every reading of the flying aircraft to arrive before it's needed, and because easing a jump away over 3 seconds turns it into a brief slowdown that no pilot sees as a jump. The other numbers fill the gaps between: carry the aircraft on for up to 2 seconds when readings stop, write a jump of over 1km at once, and keep a paused aircraft still.

On every PC but the pilot flying's, `Follow`, a routine in Dual Input's module inside the sim, freezes the aircraft and [draws it from samples](../how-it-works/how-does-a-following-pc-draw-the-aircraft.md), the readings the flying PC sends about 20 times a second. We settled these values on 2026-10-17 as starting values, for the bench and flights with friends to tune.

| Value | What it does | In the code |
| --- | --- | --- |
| 400ms | How far behind the samples `Follow` draws | `DELAY`, `src/features/flight-model/core/src/lib.rs` |
| 2s | How long it carries the aircraft on past the newest sample, or on its own motion at a handover, before it holds it | `CARRY`, `src/features/flight-model/routines/src/follow.rs` |
| 3s | How long a correction takes to shrink to nothing | `EASE`, same file |
| 1km | A correction bigger than this is written at once | `AT_ONCE_M`, same file |
| 50ms, after 100ms | A paused flying PC sends its last sample again this often, once this long has gone with no reading | `PERIOD`, `src/engines/messages/src/flight_model.rs`, and `QUIET`, the core's crate |
| 5ms a second | The most the clock offset a following PC applies moves | `PER_SECOND`, `src/platform/network/src/slewed.rs` |

## 400ms behind

The flying PC stamps each sample with when it was read, and the following PC draws the aircraft where it was 400ms before now. The trip between the PCs uses up part of that time, so a sample is no use unless it arrives within 400ms.

- **Almost every sample does.** In the friends' runs of the network tests before any of this was built, samples later than 400ms came to 0.4% or fewer in all but one run, which reached 1.6%. In our own run, with loss in both directions, they were 1.1% and 2.7%. A late sample is simply missing, and a missing one is bridged without a trace (below).
- **It's what FS Copilot uses.** FS Copilot, another shared-cockpit add-on whose code we read and have flown with, draws its following aircraft 400ms behind.

**Chosen over a delay that follows the path,** shorter on a direct connection between the PCs than through a relay. We left that for later. The core sends the delay with every sample it feeds `Follow`, so such a change would touch only the core.

The cost is that a following pilot sees the aircraft 400ms late, which matters most at a handover (below).

## 2 seconds of carrying

When `Follow` runs past its newest sample, it carries the aircraft on along the straight line through the last two, for up to 2 seconds, then holds it where the carry ended ([what a following PC does when the samples stop](../how-it-works/what-does-a-following-pc-do-when-the-samples-stop.md)).

- **2 seconds is how long a dead direct path takes to give way to the relay,** so the commonest long gap is covered.
- **It stays close.** In a standard-rate turn at 150 kt, 2 seconds of carrying strays about 8m from the path. Past that, the guess would grow worse, so it holds.

**Chosen over carrying on the velocities.** At a raised simulation rate, the aircraft moves that many times faster than its velocities say, so a carry on them would fall behind. The line through two samples already moves at the pace they were flown.

## 3 seconds of easing, and 1km at once

Whenever the place `Follow` would draw can step from the frame before's, it takes the difference as a correction, adds it to what it writes, and shrinks it along a straight line to nothing over 3 seconds. That's when a sample is old enough to draw from again after a gap or at a start, and when a carry goes on from a newer sample. So the aircraft slides back onto the path at one steady speed.

A correction over 1km is written at once, as after a long gap, since easing 1km in 3 seconds would slide the aircraft far faster than it flies.

**Chosen over writing each step at once,** which would make the aircraft jump on screen.

### At a handover

The ease matters most here. When control passes, the old pilot flying's aircraft has been at its true place, and must drop back onto the new pilot flying's path, 400ms behind what they saw, which was itself 400ms behind: about 0.8 seconds of path, or 62m at 150 kt.

- **Carried and eased,** as `Follow` does it, the aircraft flies on at its own speed for 0.4 seconds, then slows to about three-quarters of its speed for 3 seconds.
- **Held and written** instead, it would stop in the air for 0.4 seconds, then jump back about 31m.

In the sim on 2026-11-11, a following 58P flying 89.1 m/s slowed to 64.4 m/s at the least through the ease, and the pilot found the handover smooth. Two pilots on two PCs then saw no stop or jump in [13 handovers](../findings/does-a-following-aircraft-move-smoothly-between-two-real-pcs.md).

### Entering the flight

The ease is kept for an aircraft that was already with the crew. A pilot who enters the flight starts `Follow` with no routine before it, and their aircraft is written at the pilot flying's place in one frame, at any distance.

**Chosen over easing in, as at a handover.** The Ready to fly cutscene shows the aircraft while `Follow` is already writing it, so a crew member who loaded at the next stand watched their aircraft slide over, and one who started on a runway slid to the stand through trees. We changed this on 2026-12-06.

## A paused flying PC repeats its last sample

While the flying PC's sim is paused, its core sends the last sample again every 50ms, once 100ms go by with no new reading, each stamped 50ms after the one before. The following aircraft then stands still, as the flying one does.

**Chosen over leaving it to the gap's rules,** which would carry the aircraft on for 2 seconds past where it paused, hold it there, and ease it back once the pause ended. It works whether or not the module keeps running in a pause, which nobody has measured. If it does, its readings keep coming and nothing is sent again. [How the flying PC reads its aircraft](../how-it-works/how-does-the-flying-pc-read-its-aircraft.md) has more.

## The clock offset moves 5ms a second at most

Each PC's clock stands some offset from the others', which the network estimates once a second. A following PC takes the estimate as it stands when `Follow` starts, and after that moves toward it by at most 5ms a second.

**Chosen over taking each estimate at once.** A step in the estimate, as when the connection moves between paths, would then move the aircraft in one frame: 10ms at once is 0.8m at 150 kt. At 5ms a second, it only slows or speeds the drawn aircraft by up to 0.5%, and a 30ms step is taken up within 6 seconds.

## What's left open

- A delay that follows the path.
- Whether the values are right beyond the 58P and the flights so far. They've held on the bench, in the sim against a stand-in pilot, and in the first flight with friends, in the 58P.

## History

- 2026-12-06: `Follow` started by carrying the aircraft's own motion and easing in from it every time, a pilot entering the flight included.
- 2026-11-11: `Follow` eased only when a sample became old enough to draw from again, so samples of a gap that arrived together made the aircraft jump back onto the path in one frame. Before its first sample it carried its own motion with no limit; now that's 2 seconds, as past the newest sample.
