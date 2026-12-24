---
title: Does clearing a notification group cut off another?
about: [sim/simconnect/masking]
date: 2026-11-09
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999]
code: [experiments/areas/architecture/flight/client/src/main.rs, tools/sim/state-sync.ts, experiments/areas/aircraft/p02-key-event-ids.mjs]
---

Yes, if both groups are on the same connection to the sim and listen for the same event: clear one, and the other hears nothing more. A group on another connection isn't affected. So a program with several groups should never clear one while another on that connection needs the same event, or should give the group it means to clear a connection of its own.

A notification group is how a program hears the sim's key events, such as the yoke moving, through [SimConnect](../../parts/sim/simconnect.md), the sim's interface for outside programs. A group can also [mask](../../parts/sim/simconnect/masking.md) an event, which keeps it from the aircraft. Clearing the group, with `SimConnect_ClearNotificationGroup`, is the natural way to lift the mask, and that's where this bites.

## On one connection

On 2026-10-09, in a flight in the PA-24, one program had two groups for the elevator axis, `K:AXIS_ELEVATOR_SET`: a listener at the top priority, and a group that masked it. Each had an event ID of its own. The pilot moved the yoke through three phases:

| Phase | The listener heard | The masking group heard | The aircraft's elevator input |
| --- | --- | --- | --- |
| No mask | 273 | 0 | Moved over its full range |
| Masked | 262 | 262 | Held still |
| Masking group cleared | **0** | 0 | Moved over its full range |

The clear worked, as the aircraft had its elevator back. But the listener, which nobody had touched, went deaf. No call failed and the sim reported no error.

Removing a single event does the same. On 2026-10-01, a program removed one event ID from one group with `SimConnect_RemoveClientEvent`. A second group, which had another ID for the same sim event, heard nothing after that, and sending the event through that second ID failed with `ERROR`.

One more thing from that day may explain it. When several IDs on one connection stand for the same sim event, every group hears it under the ID mapped last. So the sim seems to keep one entry for each event on a connection, not one for each group.

## On two connections

On 2026-11-09, in the Baron 58P, two copies of the same program ran, each with its own connection. One listened for the elevator axis, and the other masked it, then cleared its group. In all three runs the listener went on hearing the yoke, and the cleared group heard nothing.

The test stops counting at about 20 events, so its 20, 21, and 21 mean the listener kept hearing, not that it heard only that many.

An earlier test agrees. On 2026-10-07, while we were finding out [how a program gets its mask ahead of an aircraft's](how-does-a-program-get-its-mask-ahead-of-an-aircrafts.md), one program held the mask and another listened. After the mask was cleared, the listener still heard 102 elevator events.

## What to do with several groups

- **Leave a group in place** when you're done with it, and ignore what it hears, if another group on the connection uses any of its events. That's only possible for a group that doesn't mask.
- **Put a mask on a connection of its own.** Then clearing it, or closing the connection, touches nothing else. A mask also goes when [the program holding it dies](can-a-program-keep-the-pilots-own-controls-out-of-the-sim.md).
- **Use one group for one event** where you can, and share what it hears inside your program.

Dual Input's core never clears a group or removes an event, and [each feature has a connection of its own](../decisions/why-does-each-feature-have-its-own-connection-to-the-sim.md).

## What isn't known

- **Whether the deaf group can be brought back** by adding its event again. We didn't try.
- **Whether its other events survive.** In both tests, the group that went deaf held only the one event.
- **Whether every event behaves this way.** We've seen it for the elevator axis and one radio frequency event.

One run would settle all three: a program with two groups that share one event and have one each of their own, which clears the first group, listens, adds the shared event to the second again, and listens once more. The client in `experiments/areas/architecture/flight/` is most of it.

## Where to check

- **One connection:** `experiments/areas/architecture/results/p08-flight-2026-10-09-17-12-31.txt`, from "The yoke, masked".
- **Removing an event:** `experiments/areas/aircraft/results/p02-key-event-ids-2026-10-01-18-07-51.txt`, step E, and step C for the IDs.
- **Two connections:** `2026-11-09-stage-14-session-first-run.txt` and `2026-11-09-stage-14-session-reruns.txt` in `experiments/areas/sync/results/`. The test is `groupCleared` in `tools/sim/state-sync.ts`. A run on 2026-11-10 failed before the clear, because neither program heard the yoke, so it says nothing either way.
