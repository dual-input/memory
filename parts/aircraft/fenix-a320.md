---
name: Fenix A320
also: [Fenix, A320, fnx-aircraft-320]
date: 2026-12-17
---

The Fenix A320 is an Airbus A320 airliner for the sim, made as an add-on by Fenix. Its systems run in a separate program, `FenixSystem.exe`, outside the simulator.

The cockpit's switches and knobs pass what the pilot does to that program through variables in the sim, and it sends back what the lights and displays should show.

For Dual Input, this means setting the switches and knobs and letting each PC's Fenix work out the rest. The results can come late: when battery 1 was switched on, battery 2's OFF light took 1.2 seconds to come on.

## What we've learned from it

- [How does the Fenix read its knobs?](../../notes/findings/how-does-the-fenix-read-its-knobs.md) As counters: what matters is how far one moves, not its value.
- [What do the Fenix A320's lights show?](../../notes/findings/what-do-the-fenix-a320s-lights-show.md) What the systems make of a switch, not where the switch is.
- [How long does an aircraft restore its switches?](../../notes/findings/how-long-does-an-aircraft-restore-its-switches.md) The Fenix took the longest of the six aircraft measured.
- [Why won't Steam start the sim after it closes?](../../notes/findings/why-wont-steam-start-the-sim-after-it-closes.md) A program Fenix's package has the sim start can outlive the sim.

## Which version

Fenix's A319, A320, and A321 are versions of one aircraft folder, `FNX_32X`. It holds 20 versions in all, since each of the three comes in several, such as `FNX_320_CFM_SL`. Both pilots must fly exactly the same one: two different A320s count as different aircraft. Our measurements are from the A320, package `fnx-aircraft-320`, version 2.4.0.4720.

It has been tried only with a small test profile and test scripts, so just a few of its controls are known to sync. [About aircraft](../aircraft.md) lists the other aircraft.
