---
title: Why does the sim's autopilot wind up in a frozen aircraft?
about: [sim/autopilot]
date: 2026-12-06
evidence: documented
seen_on: [MSFS 2024 SDK documentation, bksq-aircraft-baronpro 0.1.1]
---

Because it steers through controllers that add up the error they see, frame after frame. A frozen aircraft never reaches the bank or pitch the autopilot asks for, so that sum grows until it hits its aircraft's cap, and since the controller never stops running, nothing resets it. When the aircraft is let go, the built-up output moves the controls at once.

In a Dual Input flight, the PCs that don't fly [freeze their aircraft](../../parts/sim/freezing.md) and place it where the flying one is. Their pilots' autopilots stay engaged there and go on steering. This note is the mechanism behind what that does on the [Baron 58P](what-happens-to-the-58ps-autopilot-while-it-follows.md) and the [Cessna 172](what-happens-to-the-c172s-autopilot-through-quick-handovers.md).

## The controllers

The sim's autopilot flies with PID controllers: the roll controller turns the error between the bank it wants and the bank it has into aileron, and the pitch controller turns the pitch error into elevator, or into elevator trim on an aircraft that sets `pitch_use_trim`. Each has a part in proportion to the error, a part that adds the error up over time, and a part for how fast it changes ([PID primer](https://docs.flightsimulator.com/msfs2024/retail/samples-tutorials/primers/pid-primer/)).

Toward a target it can't reach, the primer says, the adding-up part "will accumulate to infinity". Each aircraft caps it in its `systems.cfg`, with `roll_pid_max_I_accumulation` and `pitch_pid_max_I_accumulation`. A frozen aircraft's target is out of reach by definition, so its controllers climb to that cap.

## What resets it

A controller starts fresh only when it runs in a frame after not running for the 10 frames before. How it starts is each aircraft's choice, in `roll_pid_reset_mode` and `pitch_pid_reset_mode` ([systems.cfg](https://docs.flightsimulator.com/msfs2024/retail/content-configuration/cfg-files/systems.cfg/)):

| Mode | On a reset |
| --- | --- |
| 0, the default | Keeps what it had added up |
| 1 | Starts from zero |
| 2 | Starts from the aircraft's state as it is |

So a controller that keeps running keeps what it has built, and one that pauses for under 10 frames does too. No key event resets one ([autopilot events](https://docs.flightsimulator.com/msfs2024/retail/programming-apis/key-events/aircraft-autopilot-and-flight-assistance-events/)). That's why every fix on [the 58P's item](../items/the-58p-banks-and-trims-by-itself-after-a-handover.md) either keeps the error at zero or stops the controllers for 10 frames.

## Which aircraft it applies to

It applies to an aircraft that flies with the sim's own autopilot. What we know of each:

- **Baron 58P:** its KFC 150 is the sim's own autopilot, and its `systems.cfg` sets `pitch_use_trim = 1`, `pitch_pid_reset_mode=2`, and `roll_pid_reset_mode=2` (read in bksq-aircraft-baronpro 0.1.1, `SimObjects/Airplanes/bksq-aircraft-baronpropress/systems.cfg`). So it flies pitch through the trim, which is why its trim is what runs away, and a reset would start from the aircraft's state.
- **Cessna 172 G1000:** its avionics are built on Working Title's framework. There, the flight directors compute a target bank and pitch in proportion to their errors, with nothing that adds up, and the default output writes them to `A:AUTOPILOT BANK HOLD REF` and `A:AUTOPILOT PITCH HOLD REF` each frame and engages the sim's own bank and pitch hold (read in Microsoft's msfs-avionics-mirror, `src/sdk/autopilot/AutopilotDriver.ts` and `Autopilot.ts`). So the build-up likely lives in the sim's controllers under those holds, as on the 58P, but that the G1000 NXi uses that default output is unverified. Its `systems.cfg` is in an encrypted archive, so its reset modes and caps are unread. And since the framework engages the holds again in the next frame, a fix that turns them off to reset the controllers has to keep them off for all 10 frames.
- **Aircraft that bring their own autopilot**, as [the A220 and A350](../../parts/sim/autopilot.md) do, haven't been looked at. Whether theirs adds up error in a frozen aircraft depends on how each is built.

FS Copilot, another shared-cockpit add-on whose code we read, freezes and writes the following aircraft the same way, and its 58P profile syncs the KFC 150 and the trim, so its following autopilot would wind up the same (read in the FS Copilot fork, `FsCopilot.Bridge.Wasm/wasm_module.cpp`, and in the FS Copilot profiles, `definitions/bksq-aircraft-baronpropress.yaml`; not run).

## Where to check

- The measurements, in the notes on [the 58P](what-happens-to-the-58ps-autopilot-while-it-follows.md) and [the C172](what-happens-to-the-c172s-autopilot-through-quick-handovers.md)
- The SDK pages linked above, and [the autopilot variables](https://docs.flightsimulator.com/msfs2024/retail/programming-apis/simvars/aircraft-simvars/aircraft-autopilot-and-assistant-variables/), which say the sim overwrites `A:AUTOPILOT BANK HOLD REF` the next frame
