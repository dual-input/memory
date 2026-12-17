---
title: Black Square's Bonanza Professional
kind: overview
name: Bonanza
also: [Bonanza Pro, bksq-aircraft-bonanzapro]
date: 2026-12-17
---

The Bonanza is a light aircraft with one engine. The one we've looked at is the A36 Bonanza Professional, an add-on for Microsoft Flight Simulator 2024 made by Black Square, who also make the [Baron 58P](../../parts/aircraft/baron-58p.md). Its package, `bksq-aircraft-bonanzapro`, has piston, turbocharged, and turbine versions.

We know it mostly from reading its files, version 0.1.1, and from loading the piston version in the sim on 2026-10-01. The record has no shared flight in it, and the test profiles don't include one.

## Why it comes up

One click on its autopilot switch can send two events. It sends `K:AP_MASTER`, which turns the autopilot on or off, and also `K:TOGGLE_FLIGHT_DIRECTOR` if the flight director is off. The flight director shows the pilot where the autopilot wants to steer.

If Dual Input passed both on, the other cockpit could end up with its flight director off. The Bonanza's own code turns the director on once the autopilot engages, and the second event could then turn it off again. This comes from reading the files, and hasn't been tried in the sim.

It was the case behind `ignore`, the setting that keeps such a side effect from being sent: [How does ignore work?](../../notes/how-does-ignore-work.md) Whether `ignore` would suit the Bonanza itself is still open. A session that sends `K:AP_MASTER` to a Bonanza with its director off would settle it.

[About aircraft](../../parts/aircraft.md) lists the other aircraft.
