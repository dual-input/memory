---
title: Why does each feature have its own connection to the sim?
about: [architecture/core/sim-connection]
date: 2026-11-22
rests_on: [does-clearing-a-notification-group-cut-off-another, what-happens-when-a-program-creates-an-aircraft-the-sim-lacks, can-a-program-keep-the-pilots-own-controls-out-of-the-sim, how-does-a-program-get-its-mask-ahead-of-an-aircrafts]
code: [src/platform/sim-service/src/connections.rs, src/platform/sim-service/src/calls.rs]
---

So that closing one connection ends everything a feature set up in the sim, and nothing of another feature's. A feature is one piece of the core, the Dual Input program on each pilot's PC, such as the one that shares AI traffic. The core reaches the sim through SimConnect, the sim's interface for outside programs, which lets one program hold several connections. We decided this on 2026-10-15.

The platform, the core's shared services, has a connection of its own too, open as long as the sim runs. [How does the core connect to the sim?](../how-it-works/how-does-the-core-connect-to-the-sim.md) has how they all open and come back.

## What it gives

- **Cleaning up is one step.** SimConnect's documentation says that when a connection closes, the sim removes [all objects, groups, and definitions](https://docs.flightsimulator.com/msfs2024/retail/programming-apis/simconnect/api-reference/general/simconnect_close/) that belonged to it. We've seen it for a program that was killed: [the aircraft it had created](../findings/what-happens-when-a-program-creates-an-aircraft-the-sim-lacks.md) were gone, and so was [its hold on the pilot's controls](../findings/can-a-program-keep-the-pilots-own-controls-out-of-the-sim.md). So a feature doesn't have to undo each thing it did.
- **Features can't cut each other off.** On one connection, clearing one group of events silenced another group that listened to the same event. Across two connections, [it didn't](../findings/does-clearing-a-notification-group-cut-off-another.md).
- **The platform can be early.** To hold back a pilot's input ahead of an aircraft's own code, a program has to [register first](../findings/how-does-a-program-get-its-mask-ahead-of-an-aircrafts.md). The platform's connection opens as the sim starts, long before any feature needs one.

## What closes one

| When | Whose connection |
| --- | --- |
| The profile, the file that says what syncs in an aircraft, unloads | Only the features marked for it: state sync, which syncs the switches, and avatars, which draws the crew's figures |
| The feature closes it, with `cx.sim().close()` | Its own. `sim-variables`, which reads and sets what profiles name, does so as its pilot leaves the session's flight |
| The sim closes or crashes | All |

At a close, the feature's [routines](../how-it-works/how-does-our-module-run-a-features-routine.md) in our module end first. Then the core removes each object the feature created, and closes the connection. It removes them itself because we've measured only what a killed program leaves behind, not a closed connection. The feature's next call opens a new, empty connection.

## Why an unload ends only some features' work

A profile can unload in the middle of a flight. In [a test session](../how-it-works/how-does-a-test-session-reload-the-profile.md), saving the profile loads it again while the pilots fly. State sync and avatars work from the profile, so they start over with it. The other features don't, and run in aircraft that have no profile at all.

If an unload closed every connection, a save in flight would stop the routines that make one aircraft follow the other, while the feature behind them carried on as if they ran. The following aircraft would fly on by itself, or hang where it was, until control passed. The other pilots' AI traffic would disappear and come back.

So a feature says when it registers that its work ends with the profile, with `.ends_with_profile()`. The mark goes that way around because only two features need it. One added later keeps its connection unless it says otherwise, and forgetting the mark can't stop an aircraft in flight.

A marked feature makes no call to the sim while it handles `ProfileUnloaded`. The close comes right after, and the call would open the connection again.

The features without the mark end their own work. When their pilot leaves the flight, the feature that moves the aircraft ends its routine, and traffic removes its copies. They have to anyway, since an aircraft with no profile never unloads one.

## What it costs

- **What the connections cost the sim is unmeasured.** Up to ten can be open at once today, the platform's included.
- **The order between two connections is lost.** What the sim sends on one can't be placed before or after what it sends on another. No feature needs that so far.

If the connections turn out to cost too much, the platform can put several features on one. No feature sees its connection, so none would have to change.

## History

- 2026-11-22: A feature couldn't close its own connection. `sim-variables` needed to, since several features share its connection and it lasts one flight, whatever profiles load and unload in it.
- 2026-11-21: A profile's unload closed every feature's connection and ended its routines. That was fine while a profile unloaded only as its pilot left the flight, and test sessions, which load it again in flight, would have broken it.
