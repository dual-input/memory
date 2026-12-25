---
title: What does the aircraft do as control passes?
about: [flight-model]
date: 2026-11-24
code: [src/features/flight-model/routines/src/follow.rs, src/features/flight-model/core/src/lib.rs]
---

For the pilot who hands over, their aircraft flies on as it was for 0.4 seconds, then slows a little for 3 seconds as it drops back onto the new pilot flying's path. It never stops or jumps, and pilots found it smooth.

The PC of the pilot flying reads its aircraft and sends it to the others, and every other PC follows: it freezes its own aircraft and draws it [400ms behind the samples](how-does-a-following-pc-draw-the-aircraft.md). When control passes, the two PCs swap. The new pilot flying's aircraft is let go where it was drawn, 400ms behind the old one, and the old pilot flying's PC starts following it.

## Which routine runs when

Two routines in Dual Input's module inside the sim do this work. `Lead` reads the aircraft, and `Follow` places it.

| Routine | Runs while |
| --- | --- |
| `Lead` | This pilot holds control and is in the flight, preflight included, and no playback runs |
| `Follow` | This pilot is in the flight and another holds control, preflight included, or a playback of the recorder runs |

Dual Input's core, its main program on each PC, ends one and starts the other when the pilot enters or leaves the flight, when control passes, when the session ends, and when a playback starts or stops. With more than two pilots, a PC that goes on following when the pilot flying changes starts `Follow` afresh, with no samples, for the new pilot flying's samples.

Both routines run on through a profile's unload while their pilot stays in the flight, as when a test session reloads its profile in flight. A profile is the file that tells Dual Input which switches to sync, and flight-model sync needs none.

## Its first frames, for the pilot who hands over

1. **In its first frame, `Follow` freezes the aircraft and reads how it's moving**: its pose, its velocity over the ground, and the simulation rate.
2. **It carries that motion on**, at the velocity times the rate, until a sample is 400ms old, which takes about 0.4 seconds. Meanwhile it sends no control events, so the yoke stays where the pilot holds it.
3. **Then it eases onto the samples.** The new pilot flying's aircraft is 0.4 seconds behind the old one's, and `Follow` draws 0.4 seconds behind that, so the aircraft has to drop back about 0.8 seconds of its path. That's 62m at 150 kt. `Follow` eases that over 3 seconds, so the aircraft slows to about three-quarters of its speed for those 3 seconds. Held still and then written, it would have stopped in the air for 0.4 seconds and then jumped.

If no sample comes, it carries its own motion for at most 2 seconds, then holds the aircraft frozen where it is. [When the samples stop](what-does-a-following-pc-do-when-the-samples-stop.md) covers the same.

## What was measured

In the sim, on 2026-11-11, in the Black Square Baron 58P with a stand-in for the other pilot:

- **In the first session**, the pilot at the sim found the handover in flight a bit rough. Nothing was recorded through it.
- **In the second**, which recorded it, the pilot found it smooth. The 58P flew at 89.1 m/s before the handover, between 64.4 m/s and 103.2 m/s during the ease, and at 89.4 m/s at the end. The largest change between two frames was 26.0 m/s, the step into the ease. We haven't explained the 103.2 m/s. It may be one frame's time read late.

In the first flight between two real pilots on two PCs, on 2026-11-11 and 12, control passed 13 times, in level flight and in turns. Neither pilot saw a stop or a jump at any of them. The 58P's autopilot stayed engaged through a handover each way, so `Follow`'s control events don't disengage it.

## At a raised simulation rate

A raised rate moves the aircraft that many times faster than its velocity says. So `Follow` multiplies the velocity by the rate as it carries the aircraft's own motion. At a simulation rate of 2, the old pilot flying's aircraft carried on at about the speed it flew, neither half nor double: 130.8 m/s before the handover and 123.3 m/s in `Follow`'s first 400ms in one session, and 133.3 m/s and 123.8 m/s in the other.

After that, `Follow` carries through a gap along the line between samples, which keeps whatever rate the samples were flown at. Nobody has measured how closely a following aircraft keeps up over a longer stretch at a raised rate. Flying one at a rate of 4 would show it.

## What else happens as control passes

- **The engaged autopilot of the pilot taking control.** It has been flying an aircraft that `Follow` held frozen, and its effort built up. As control passes, it rolls the aircraft and runs the trim for several seconds. [What happens to the 58P's autopilot while it follows?](../findings/what-happens-to-the-58ps-autopilot-while-it-follows.md) has what was measured, and [the 58P banks by itself after a handover](../items/the-58p-banks-and-trims-by-itself-after-a-handover.md) the ways to fix it.
- **The levers and the trim**, which only the pilot flying's PC sends, are [set to the old pilot's values](what-happens-to-the-pilot-flyings-entries-when-control-passes.md) on the new pilot's PC.

## Where to check

- In `src/features/flight-model/routines/src/tests.rs`: `at_a_handover_the_ex_pfs_aircraft_flies_on_eases_back_and_never_stops_or_jumps`, `at_a_simulation_rate_of_2_the_ex_pfs_aircraft_carries_on_at_the_speed_it_flew`, and `before_its_first_sample_follow_carries_its_own_motion_2s_then_holds`.
- `settle` in `src/features/flight-model/core/src/lib.rs` picks the routine.
- The sessions in the sim: `2026-11-11-stage-16-session-first-run.txt` and `2026-11-11-stage-16-session-second-run.txt`, and the two-pilot flight's core logs, `2026-11-11-flight-with-friends-pilot-a-core-log.txt` and `2026-11-11-flight-with-friends-pilot-b-core-log.txt`, all in `experiments/areas/flight-model/results/`.

## History

- 2026-11-24: Nothing but control decided which routine ran. Since then a playback of the recorder runs `Follow` in place of `Lead`, so the aircraft flies the recorded path while its author keeps control.
- 2026-11-21: A profile's unload ended both routines, and nothing started them again. It now ends only the routines of features that load a profile.
- 2026-11-11: Before its first sample, `Follow` carried the aircraft's own motion with no limit. It now carries it for at most 2 seconds, then holds.
