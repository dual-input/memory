---
title: At which priority does a sent-back input reach the aircraft?
about: [sim/simconnect/masking, aircraft/777]
date: 2026-10-01
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1, "PMDG 777-300ER, version not recorded", "A2A PA-24-250, version not recorded"]
code: [experiments/areas/flight-controls/p01-mask.mjs, src/engines/sim-client/src/client.rs]
---

At 10,001,000, just behind the mask, or anywhere further back for the sim's own flight controls. Sent at 10,000,001, one place behind the mask's 10,000,000, the input came back to the masking group itself. The PMDG 777's own yoke takes it only at 10,001,000, and only when it's sent with SimConnect's older call for sending an event.

A program that [masks](../../parts/sim/simconnect/masking.md) the pilot's yoke can send each value on changed, mixed with a second pilot's or scaled, so the aircraft acts on that instead. Sending an event to the sim names a priority, and delivery starts there and goes to every group behind it. A larger number is further back.

## What each priority reached

On 2026-10-01, a probe masked the yoke at 10,000,000 and sent each value back at half. The Baron was tried only at 10,000,001, and the newer call, below, was used except where the table says otherwise:

| Sent at | Baron 58P and PA-24, the sim's own yoke | 777, the sim's own yoke, `A:YOKE Y POSITION` | 777, its own yoke, `L:yokes_Fore_Aft` |
| --- | --- | --- | --- |
| 10,000,001 | Didn't move: back to the probe's mask on the Baron, and nothing arrived on the PA-24 | Didn't move: back to the probe's mask | Didn't move |
| 10,001,000 | At half on the PA-24, ±16.3% against ±32.6% | Didn't move | At half with the older call: 0.5 to 1.5, against 0 to 2 free. Not with the newer |
| 100,000,000, 1,900,000,000, 2,000,000,000 | At half on the PA-24 | At half, ±50% | Didn't move, with either call |

- **At 10,000,001, the probe's own mask caught its sends.** It heard each one, knew it as its own, and masked it. That fits the SDK's rule that a group asking for a taken priority goes just behind it: if another program on our PC already held 10,000,000, the probe's group sat at 10,000,001. Which program, nobody checked. On the PA-24, nothing arrived at all, which fits Accu-Sim's group sitting ahead of it, as in [how a program gets its mask ahead of an aircraft's](how-does-a-program-get-its-mask-ahead-of-an-aircrafts.md).
- **On the 777, PMDG's code sits between 10,001,000 and 100,000,000.** At 10,001,000 something took the event before the sim's own yoke, most likely PMDG's group. From 100,000,000 back, the sim's yoke moved and PMDG's didn't, since the sends landed behind PMDG's groups.
- **The 777 drops what comes by the newer call.** SimConnect's older call, `SimConnect_TransmitClientEvent`, carries one value. The newer, `SimConnect_TransmitClientEvent_EX1`, carries five, and arrives as another kind of message, which PMDG's code appears to mask and drop. That's our reading of how it behaves, not of its code. The 777's side is in [which key events an aircraft ignores through SimConnect](which-key-events-does-an-aircraft-ignore-through-simconnect.md).

So mixing two pilots' inputs works on the 777 by masking at 10,000,000 and sending the mixed value at 10,001,000 with the older call.

## The fifth value

The newer call's fifth value reaches every group that hears the event. The probe put a mark of its own there, and it recognized its own sends by that mark. A send meant for an aircraft's own code should still use the older call, which has no room for the mark, so a program that sends that way has to know its own sends some other way.

## In Dual Input

Dual Input sends nothing back yet, since it masks nothing. `key_on` in `src/engines/sim-client/src/client.rs`, which sends a key event to one object in the sim, uses the older call because of the 777, and sends from the very top, so the event also reaches Dual Input's own listening group.

## What isn't known

- Where other aircraft with their own flight-control code sit, besides the PA-24 and the 777.
- Whether the throttle behaves as the yoke does. It was sent back only on the Baron at 10,000,001, where the probe's mask caught it as it did the yoke.

## Where to check

In `experiments/areas/flight-controls/results/`, each a `.txt`: `p01-mask-2026-10-01-20-39-35` for the Baron, `p01-mask-2026-10-01-20-46-10` for the PA-24, `p01-mask-2026-10-01-20-59-42` for the 777 with the newer call, and `p01-mask-2026-10-01-21-07-52` for the 777 with the older.
