---
title: A load runs from Fly, through the loading screen, to Ready to fly, and the aircraft goes on changing its own controls for a while after
kind: overview
name: Loading
also: [RTC_END, Ready to fly]
date: 2026-12-17
---

Loading is what Microsoft Flight Simulator does between a pilot choosing a flight and flying it. It starts when they click Fly on the world map, goes through the loading screen, and ends when they click Ready to fly. On the aircraft we timed it usually took 14 to 20 seconds, and once 67.

The aircraft isn't finished at that point. Many go on moving their own switches for several seconds, for example to restore how they were last left. Dual Input, which copies each pilot's switch changes to the other's cockpit, could take those moves for the pilot's. So it waits for the aircraft to settle before it lets the pilot say they're ready.

Restarting a flight from the pause menu loads the aircraft again, and the wait starts over.

## After Ready to fly

- [How long does an aircraft restore its switches?](../../notes/how-long-does-an-aircraft-restore-its-switches.md) Up to about 12 seconds on the six aircraft measured.
- [When does an aircraft count as settled?](../../notes/when-does-an-aircraft-count-as-settled.md) 30 seconds after Ready to fly.
- [Why does settling take 30 seconds?](../../notes/why-does-settling-take-30-seconds.md)

## When it goes wrong

- [What does a load with no aircraft look like?](../../notes/what-does-a-load-with-no-aircraft-look-like.md) Sometimes the sim starts the flight without one, and the pilot has to load again.

## Related

- [How long does loading a profile take?](../../notes/how-long-does-loading-a-profile-take.md) A different kind of loading: Dual Input reading its own file about the aircraft.
- [How does a catch-up run?](../../notes/how-does-a-catch-up-run.md) What a pilot who joins late gets once they've loaded.

Dual Input follows a load through events from [SimConnect](../../parts/sim/simconnect.md), the sim's interface for outside programs. `FlightLoaded` comes at Fly, and `RTC_END` at Ready to fly. The second is a flow event, which the sim's SDK calls `SIMCONNECT_FLOW_EVENT_RTC_END`. The code is in `src/engines/sim-awareness/src/lib.rs`. The other notes on how the sim behaves are under [the sim](../../parts/sim.md).
