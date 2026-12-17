---
title: Why do writes that read the cockpit wait in the sync engine, and not somewhere in the sim?
kind: decision
about: [sync/engine/writes]
date: 2026-11-19
rests_on: [how-soon-does-the-sim-show-an-autopilot-events-effect]
code: [src/engines/sync-engine/src/state.rs]
---

Because a check made inside the sim can read a value that's just as out of date, and the sync engine can wait until the earlier change really shows.
The sync engine is the part of Dual Input, outside the sim, that decides how to make one pilot's change in the other pilot's cockpit.

## The problem

Some writes look at the cockpit before they act.
A toggle, for example, presses its button only if the switch isn't already where it should be.
That goes wrong when another write has just changed the switch and the change doesn't show yet.

It happened on our first flight with two pilots, in a Black Square Baron 58P:

1. The pilot flying went from vertical speed mode to altitude hold, so two changes arrived together: altitude hold on, and vertical speed off.
2. The other PC sent the altitude hold event, which also turns vertical speed off.
3. The vertical speed toggle still read the mode as on, so it pressed the button, which turned vertical speed back on and altitude hold off.

## Why not check in the sim

Our first idea was to have code inside the sim check the mode right before pressing, as the 58P profile of FS Copilot, an earlier shared-cockpit program, does.
On 2026-11-19 we tried it in the 58P, on the ground at about 70 frames a second:

- The altitude hold event never showed its effect in the frame it was sent. It took 1 to 3 frames, depending on how we sent and read it.
- The check in the sim read the old mode 15 times out of 15, and each run ended with both modes off.

We could also have had our module in the sim hold each such write for 3 frames.
We chose the engine because the module's wait wouldn't have covered values read from a display's JavaScript, or profile functions that read other controls.
It would also have meant sending every key event through the module, which we didn't do then.
Waiting in the engine covers both. It also waits for the change itself, rather than for a number of frames.

## What the engine does

Three kinds of write wait: a `toggle`, a write that steps with `inc` and `dec`, and a write function.
They wait while another entry has a written value that hasn't shown in the cockpit yet.
One frame after nothing is left to wait for, the write looks at the cockpit and acts.
In the example, it finds vertical speed already off and does nothing.

- Later writes queue behind it, in order, even ones that only set a value.
- If a newer value arrives for the waiting entry, the write uses that one.
- Putting back a control this pilot may not change doesn't wait, and neither do the writes made on taking control.
- [Event entries](../parts/sync/engine/events.md) don't wait this way, even when their `write` is a function that reads the cockpit. They do stay in order behind a waiting write that arrived before them.
- On the PC of a pilot who isn't flying, writes to controls only the pilot flying may change, such as trim, hold nothing up. That PC's own autopilot can move them before they read back.

## What it costs

If the aircraft never takes a write, the writes behind it wait until the engine gives up on it, 1.5s after its last action.
Several of these add up: in a test where a stand-in for the sim took none of the 58P's writes, catching up took about 25s.
We accepted that as a known limit on 2026-11-23.

The code is `write`, `pending_besides`, and `release` in `src/engines/sync-engine/src/state.rs`.
The measurements are in `experiments/areas/sync/results/p33-frame-order-2026-11-19-19-17-58.txt`.
