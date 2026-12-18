---
title: How does a program get its mask ahead of an aircraft's?
about: [sim/simconnect/masking]
date: 2026-10-07
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, "A2A PA-24-250, version not recorded"]
code: [src/platform/sim-service/src/awareness.rs, src/engines/sim-client/src/client.rs, experiments/areas/flight-controls/p01-mask.mjs, experiments/areas/flight-controls/p03-mask-at-start.mjs]
---

By asking for the priority before the aircraft's own code does. Two groups can't share a priority: the sim puts a group that asks for one already taken just behind it, so whichever registers first hears the event first and can [mask](../../parts/sim/simconnect/masking.md) it. A group can take its priority long before it masks anything, held open by an event it only listens to, and add the axes later. Dual Input's core takes such a group as soon as it connects to the sim.

The aircraft that showed this is A2A's [PA-24](../../parts/aircraft/pa-24.md), whose own code, Accu-Sim, reads the yoke and throttle itself, and from what we saw, masks them at 10,000,000, the same top priority a program would use to [keep the pilot's controls out of the sim](can-a-program-keep-the-pilots-own-controls-out-of-the-sim.md).

## Second is behind

On 2026-10-01, a probe masked the PA-24's elevator and throttle at 10,000,000:

- **Masks in after the aircraft loaded:** Accu-Sim got the input. Its `L:ElevatorInput` and `L:Throttle1Position` covered their full range, and the probe heard none of the hardware's events. It heard only the aircraft's own `K:AXIS_ELEVATOR_SET`, within ±5,349, which Accu-Sim sends to drive the sim's stock elevator. Masking those froze the stock yoke while Accu-Sim's input kept moving, so a mask on an event the aircraft also sends catches the aircraft's output too.
- **Masks in before the aircraft loaded:** the probe heard all 467 elevator events, across ±16,380, and neither variable moved. Once the masks were cleared, both covered their full range. The masks stayed in place through the flight's load.

The SDK says so: a group that asks for a taken priority gets the next lower free one. We missed that before the test.

## Taking the priority early

On 2026-10-07, a probe started before the sim, had Steam start it, and registered its groups the moment SimConnect answered. The pilot then loaded the PA-24, parked, from the world map.

- **A group needs an event to take a priority.** Asking 10,000,000 for a group with nothing in it failed with `UNRECOGNIZED_ID`.
- **An event it only listens to is enough.** Group A, holding `K:SIM_RATE_INCR`, added as not maskable, took 10,000,000 with no error, and held nothing back.
- **It was ahead of the aircraft.** The sim announced the PA-24 9 seconds after the groups went in, when the main menu loaded it in the background, and again 381 seconds after, for the flight. With the elevator not yet in group A, the pilot's yoke moved `L:ElevatorInput` from −0.07 to 100: Accu-Sim had it. Once `K:AXIS_ELEVATOR_SET` was added to group A, maskable, after Ready to fly, group A heard all 88 elevator events that a listener at the very top heard, up to ±16,384, and `L:ElevatorInput` stayed at 100, 0% of its free range. Cleared, it moved from −100 to 100 again.

So a program that connects as early as it can gets in ahead of the main menu's aircraft too, in this one run.

Group B was to do the same with the throttle, but the throttle, bound to the sim's "THROTTLE 1 AXIS", fired no `K:AXIS_THROTTLE1_SET` that day, though it had on 2026-10-01; which event it fired, the probe didn't listen for. We didn't run it again, since group A answered the question.

## In Dual Input

When the core's connection to the sim opens for the first time, `platform_opened` in `src/platform/sim-service/src/awareness.rs` takes a group at `SIMCONNECT_GROUP_PRIORITY_HIGHEST_MASKABLE`, 10,000,000, holding `K:SIM_RATE_INCR`, not maskable. `group` in `src/engines/sim-client/src/client.rs` adds the events before it sets the priority, since the sim refuses a priority for an empty group. Nothing adds an axis to it yet: it's there so a later feature's mask sits ahead of an aircraft's own.

The core gets there early because the desktop app starts it as soon as it notices the sim's process, and the core then tries its connection every 2 seconds until the sim answers. Whether that path is as quick as the probe's, which was waiting before the sim started, hasn't been measured.

## What isn't known

- **A connection made later.** A core that starts again after a crash mid-flight, or a connection that drops and opens again, sets its group up again after the aircraft's module. By the rule above it would sit behind an aircraft like the PA-24 until that aircraft is loaded again. Nobody has tried it.
- **Later aircraft changes.** The group stayed ahead through the menu's load and the flight's, and the 2026-10-01 masks through one flight load. Nobody has loaded another aircraft and checked again.
- **Which other aircraft mask at 10,000,000.** Only the PA-24 is known to.
- **Why clearing group A was answered with `UNRECOGNIZED_ID`,** though the elevator came back after it.

## Where to check

In `experiments/areas/flight-controls/results/`, each a `.txt`: `p01-mask-2026-10-01-20-46-10` for the masks after the aircraft, `p01-mask-2026-10-01-20-55-38` for the masks before it, and `p03-mask-at-start-2026-10-07-21-11-40` for the group taken as the sim started.
