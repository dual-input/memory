---
name: Freezing
also: [freeze, frozen aircraft, FREEZE_LATITUDE_LONGITUDE_SET, FREEZE_ALTITUDE_SET, FREEZE_ATTITUDE_SET]
date: 2026-12-18
---

Freezing is how a program stops the sim from flying an aircraft. Three key events hold the aircraft's position, its altitude, and its attitude, and the program then writes them itself.

Dual Input holds every pilot's aircraft frozen in preflight, while the crew gets ready. After that, it freezes the aircraft on every PC but the flying one, and places it where the flying one is, as the [flight model](../flight-model.md) says. A frozen aircraft isn't still inside, though: the sim goes on computing much of what it would in flight.

## What a frozen aircraft does

- [What does a frozen aircraft still compute?](../../notes/findings/what-does-a-frozen-aircraft-still-compute.md) Its speeds, and the propeller, engines, and gauges with them, so a following PC writes every velocity.
- [Does a frozen aircraft know it's on the ground?](../../notes/findings/does-a-frozen-aircraft-know-its-on-the-ground.md) By the altitude it's written at.
- [Why does the sim's autopilot wind up in a frozen aircraft?](../../notes/findings/why-does-the-sims-autopilot-wind-up-in-a-frozen-aircraft.md)
- [Can a program move a pilot who is on foot?](../../notes/findings/can-a-program-move-a-pilot-who-is-on-foot.md) It also has what a freeze does to one.
- [What does the 58P do by itself while it's frozen and moved?](../../notes/findings/what-does-the-58p-do-by-itself-while-its-frozen-and-moved.md) It takes its own wheel chocks away.

## Who freezes, and what lets go

- [Why does our module write the following aircraft?](../../notes/decisions/why-does-our-module-write-the-following-aircraft.md) It also says what lifts the freeze when Dual Input stops.
- [What happens when our module stops?](../../notes/how-it-works/what-happens-when-our-module-stops.md) Everything that lets a frozen aircraft go, and when nothing does.
- [Why is shared traffic drawn a second behind?](../../notes/decisions/why-is-shared-traffic-drawn-a-second-behind.md) Each copy of an AI aircraft is frozen too, and written every frame.
- [What gets an event sent to object 0?](../../notes/findings/what-gets-an-event-sent-to-object-0.md) The pilot, while they're on foot, so the freeze goes to the aircraft's own object ID.
