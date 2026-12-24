---
title: How long does a take-control press take to be heard?
about: [session/control, architecture/core/helper]
date: 2026-11-10
evidence: measured
seen_on: [our development machine, a Focusrite USB audio interface, no sim running, 2026-11-04 to 2026-11-25]
code: [src/apps/core-helper/src/audio/output.rs, src/features/take-control/core/src/lib.rs, tools/bench/scenarios/take-control.ts, tools/sim/core-helper.ts]
---

About 80ms, and 89ms at most, from the moment a pilot's key goes down to their own PC playing the sound that says they now fly. That's under the 100ms we allow. Nearly all of it goes on getting the sound out through Windows. Noticing the press and deciding what it does takes well under 1ms.

The sound is [the cue](../decisions/why-does-a-change-of-control-play-a-cue-and-no-voice.md) every pilot in the flight hears when control passes. This is for a key or button [set to take control on a press](../how-it-works/how-does-a-pilot-take-control.md). Set to a hold, it takes the hold's 350ms more. The other pilots hear it later still, by the time the news takes to reach them over the network.

## The two parts

Two programs share the work on each PC. The core helper, a small program beside the core, sees the key and plays the sound. The core, Dual Input's main program, decides whether control passes. We timed the path in two parts and added them up. No single run timed all of it, and no sim was running.

| Part | Half the time within | At most |
| --- | --- | --- |
| From the helper's time stamp on the key to the core's order to play reaching a stand-in helper, 40 presses on the bench | 0.17ms | 0.25ms |
| From that order to the sound coming out of Windows' mix, 40 plays in each of three runs of the real helper's output | 76ms, 79ms, and 82ms | 86ms, 86ms, and 89ms |

The second part was heard by recording what Windows sends to the same device. It doesn't include what comes after that, such as a USB interface's own delay or a Bluetooth headset's.

A hold came out as it should: the order to play came 350.16ms and 350.22ms after the key went down, in two runs.

## The real helper's part

The bench's helper is a stand-in, so we timed the real one's step separately, from its stamp on a press to the core having it:

- **A key:** 0.12ms on 2026-11-04 and 0.29ms on 2026-11-25, each the time 99% of presses came within. We allow 5ms.
- **A button on flight hardware:** 0.07ms, with another program's window in front (2026-11-10, one button on a T.A320 Pilot sidestick and one on a Bravo Throttle Quadrant).

## Where the time goes

The helper keeps Windows supplied with 40ms of sound, and 30ms of it is still waiting to play each time it can add more. A new sound goes in behind that.

**One change saved about 8ms.** The helper's sound thread wakes every 10ms to add sound. It used to look for new orders before it went to sleep, so an order that came during the sleep missed a turn. It now looks after it wakes. Before, half the plays came within 85ms and 88ms in two runs, and the slowest took 98ms.

**A smaller buffer would save about 25ms more, and we don't use one.** We tried it in a throwaway test, 30 plays each:

| Sound kept ahead | Buffer | Half within | At most |
| --- | --- | --- | --- |
| 40ms | 40ms | 75ms | 87ms |
| 30ms | 40ms | 66ms | 73ms |
| 20ms | 40ms | 63ms | 67ms |
| 20ms | 22ms | 53ms | 60ms |

The same output plays the crew's shared ATC audio, and the buffer is its margin when the thread wakes late. Trading that for 25ms on a short cue would first need measuring with the sim running.

Even the smallest took 53ms, though our own waiting accounts for 20ms of it at most. So at least 33ms seems to be Windows' and the driver's, which we worked out rather than measured, and didn't split between the two.

## What we don't know

- How long it takes with the sim running and the PC busy.
- How long it takes on other sound devices.

## Where to check

- **To time it again:** `node tools/bench.ts take-control` for the first part, and `cargo test --release -p dualinput-core-helper -- --ignored --nocapture a_sound_leaves` for the second. `node tools/sim/core-helper.ts desk` times keys on the real helper, and `person 3` a button, which needs someone to press it.
- **The runs,** in `experiments/areas/control/results/`: `2026-11-04-take-control-budget.txt`, `2026-11-10-bound-button-desk-check.txt`, and `2026-11-25-combinations-desk.txt`.
- **What the helper costs the CPU** is in [a finding of its own](how-much-cpu-does-the-core-helper-take.md), and [how it plays a sound](../how-it-works/how-does-the-helper-play-a-stream-or-a-sound.md) has the output's workings.

## History

- 2026-11-04: We allowed 50ms, before we had measured it. The sound output alone took more than that even with the smallest buffer we tried, so we raised it to 100ms.
