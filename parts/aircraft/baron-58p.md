---
title: Black Square's Baron 58P Professional, the aircraft we've tested most
kind: overview
name: Baron 58P
also: [58P, Baron, bksq-aircraft-baronpro]
date: 2026-12-17
---

The Baron 58P is a pressurized light aircraft with two piston engines. Dual Input uses the Baron 58P Professional, an add-on for Microsoft Flight Simulator 2024 made by Black Square. It's the aircraft we've tested most, and the one the first version of Dual Input was built around. Two friends flew the first shared flight in it, on 2026-11-11.

The add-on's package, `bksq-aircraft-baronpro`, holds several versions of the Baron. Dual Input's profile, the file that lists the controls to sync, covers only the 58P, whose folder is `bksq-aircraft-baronpropress`. Both pilots must fly that same version. Our measurements are from package version 0.1.1.

## Its autopilot

It's a KFC 150, which is the [sim's own autopilot](../../parts/sim/autopilot.md) behind the aircraft's panel.

- [What happens to the 58P's autopilot while it follows?](../../notes/what-happens-to-the-58ps-autopilot-while-it-follows.md) It pushes against an aircraft it can't move, and rolls it when control passes.
- [What made the 58P drift after a handover?](../../notes/what-made-the-58p-drift-after-a-handover.md) A heading bug that Dual Input had jammed, since fixed.
- [What does the 58P's heading bug round to?](../../notes/what-does-the-58ps-heading-bug-round-to.md)
- [When does a write wait?](../../notes/when-does-a-write-wait.md) Its altitude hold and vertical speed mode are the example.
- [How soon does the sim show an autopilot event's effect?](../../notes/how-soon-does-the-sim-show-an-autopilot-events-effect.md)

## Its controls and profile

- [Why does fsVarsBVarCall jam an input event?](../../notes/why-does-fsvarsbvarcall-jam-an-input-event.md) Found on four of the 58P's controls.
- [How long does loading a profile take?](../../notes/how-long-does-loading-a-profile-take.md) The 58P's takes about a millisecond.

The tests use a copy of the profile, `tools/test-profiles/aircraft/bksq-baronpro.yaml`. [About aircraft](../../parts/aircraft.md) lists the other aircraft.
