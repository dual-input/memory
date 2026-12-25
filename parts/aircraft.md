---
name: Aircraft
date: 2026-12-17
---

These are the aircraft we've tested Dual Input in or measured for it, each with what's particular to it. Every aircraft has its own way of being read and set.

Some take the sim's standard commands. Others run their own systems and ignore those commands, or undo them. What works in one aircraft can therefore fail silently in the next, so each needs a profile, a file that says how to read and write its controls.

| Aircraft | What's particular to it |
| --- | --- |
| [Black Square Baron 58P](aircraft/baron-58p.md) | The most tested. The preset that sets its heading bug [rounds what it's given](../notes/findings/what-does-the-58ps-heading-bug-round-to.md), and its autopilot [keeps working while it follows](../notes/findings/what-happens-to-the-58ps-autopilot-while-it-follows.md). |
| [Asobo Cessna 172](aircraft/c172.md) | Its heading indicator [drifts](../notes/findings/how-fast-does-the-c172s-gyro-drift.md), as a real gyro does. |
| [Fenix A320](aircraft/fenix-a320.md) | A program outside the sim runs its systems, and [reads its knobs as counters](../notes/findings/how-does-the-fenix-read-its-knobs.md). |
| [Synaptic A220](aircraft/a220.md) | It ignored the [standard autopilot events](../notes/findings/which-autopilot-events-does-the-a220-take.md) we sent it. |
| [iniBuilds A350](aircraft/a350.md) | It [puts its own heading back](../notes/findings/what-sets-the-a350s-heading.md) over the sim's. |
| [iniBuilds L-1011](aircraft/l-1011.md) | Its simulated flight engineer [turns on the fuel pumps](../notes/findings/how-do-the-l-1011s-fuel-pumps-turn-on.md), and has to be told. |
| [A2A PA-24 Comanche](aircraft/pa-24.md) | It [reports most switch clicks twice](../notes/findings/does-the-sim-report-an-input-event-twice.md). |
| [Black Square Bonanza](aircraft/bonanza.md) | Known mostly from its files. A click on its autopilot button can turn on the flight director too. |
| [PMDG 777](aircraft/777.md) | It [puts its fuel back](../notes/findings/can-a-program-set-the-777s-fuel-and-payload.md) from its own fuel model every frame. |

[Where does each aircraft keep its controls?](../notes/findings/where-does-each-aircraft-keep-its-controls.md) sets the airliners side by side, and is where to start with a new one.

The FSReborn Phenom 300E and the iniBuilds A380 were measured only for [which seats the sim lists](../notes/findings/which-seats-does-the-sim-list-for-an-aircraft.md), and have no part of their own.

The 58P and the Cessna 172 have full profiles, with copies in `tools/test-profiles/aircraft/`. The others were tried with small test profiles or separate test scripts, so what we know of them covers only a few controls.

What says something about the sim itself is under [the sim](sim.md), even if it was measured in only one aircraft, and how changes cross between cockpits is under [Sync](sync.md).
