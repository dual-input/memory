---
title: How closely does a playback follow the recording?
about: [profile-extension/recorder]
date: 2026-11-28
evidence: measured
seen_on: [our development machine, "MSFS 2024, version not recorded", bksq-aircraft-baronpro 0.1.1]
code: [src/platform/tape/src/lib.rs, tools/bench/scenarios/tape.ts]
---

On our test bench, each recorded change was played within 4 milliseconds of its recorded time, and the aircraft flew within 0.3m of its recorded path. In MSFS, each playback that ran to its end took as long as its recording to within 1ms, but how far the aircraft strayed there wasn't measured.

A playback is the [recorder](../../parts/profile-extension/recorder.md) repeating what an author did in the cockpit, so they can test an aircraft's profile without a second pilot. The bench runs Dual Input's core, its main program, against a stand-in for the sim. Everything here was measured on 2026-11-24, except the row that gives another date.

## On the bench

| What | Result | Limit |
| --- | --- | --- |
| Two playbacks of 13 changes | At most 3.8ms late | 20ms |
| A playback of 71 position readings along a turn | At most 3.3ms late | 20ms |
| A pause between two changes, 5,690 to 5,723ms as recorded | Played as 5,723 to 5,729ms | 300ms off |
| A 3.5s flight with a 45° turn | Within 0.09m of the recorded path | 5m |
| The same test after a code review's fixes | Within 0.18m | 5m |
| The same test on 2026-11-28, twice | Within 0.28m and 0.29m | 5m |
| Pressing Play a second time | The same calls to the sim as the first | the same calls |

**"Late" is an upper bound.** It adds the most the playback's timer was late, 0.7ms, to the longest that any input waited in the core's queue during the run, 3.1ms. It's the time until a change entered the [cockpit stream](../../parts/sync/cockpit-stream.md), as another pilot's would, and not until the sim had acted on it.

**The path is compared with the timing taken out,** so it's how far the aircraft was from where the recorded one had been at the same point of the flight. It runs [400ms behind](../how-it-works/how-does-a-playback-fly-the-recorded-path.md) by design. In the first of these runs, it began to move 456ms after the playback started.

## In the sim

In MSFS 2024, in the air in the Black Square Baron 58P, a pilot alone in a session made 6 recordings of 4.1 to 175.4 seconds, and played them 10 times:

- 5 playbacks ran to the end, each within 1ms of its recording's length. 4 were stopped by hand, and 1 stopped when the pilot went to the main menu.
- Each recording held 20 position readings a second. 4 held no cockpit change, one held 111, and one 56.
- The core was no busier during playbacks. It took at most 23 inputs a minute over its 1ms budget, out of about 26,000, with or without one running.

The pilot watched each playback and found that it worked well. In a separate try that day, the 58P's battery, avionics master, heading bug, and left mixture went back to where they were at Record, then played in order at their own pace.

## What a recording takes in memory

- 71 position readings over 3.5 seconds took 14,528 bytes, about 205 bytes each.
- 13 changes took 29,830 bytes, most of it the state of the whole cockpit, saved once at Record.
- An hour of flying with a lever moved nonstop would hold 144,000 entries, about 30 MB. That's arithmetic, not a measurement. It's why a recording has no length limit.

## What hasn't been measured

- **The aircraft's distance from its path in the sim.** The same routine drew [a following 58P](how-closely-does-a-following-58p-keep-to-the-flying-aircraft.md) in a shared flight, which was measured.
- **The path since 2026-12-06,** when the way the aircraft is placed at a playback's start changed. The record gives no newer figure. The bench test still fails if the path is more than 5m off.
- **An autopilot mode that sets its own target,** as the 58P's vertical modes do. The bench's stand-in aircraft has no such modes.

## Where to check

- Run `node tools/bench.ts tape`. It needs no sim.
- The two runs of 2026-11-28: `experiments/areas/profiles/results/2026-11-28-stage-22o-bench.txt`.
- The core's log gives `most_late_us` at the end of each playback, how late its timer was at most, and `bytes` when a recording stops.
- The lines from the core's log in the sim: `experiments/areas/profiles/results/2026-11-24-flight-model-replay-in-the-sim.txt`.
