---
name: Autopilot
date: 2026-12-18
---

The autopilot built into the sim holds an aircraft's heading, altitude, or climb rate. Some aircraft fly with it, such as the [Baron 58P](../aircraft/baron-58p.md), while others bring their own and may ignore the sim's.

In a Dual Input flight, one PC flies the aircraft and the others follow. Dual Input freezes the aircraft on a following PC and places it where the flying one is. The autopilot there doesn't know that: if it's on, it keeps trying to steer an aircraft it can't move, and its effort builds up. When that PC's pilot takes control, the effort is released and the aircraft rolls.

**This is a known limit, with no fix built.** On the 58P it settled within about 9 seconds. In a Cessna 172 with the autopilot on, 7 handovers in 32 seconds made each PC's release stronger than its last, and after the 7th the aircraft rolled over and dived into the water.

## While a PC follows

- [Why does the sim's autopilot wind up in a frozen aircraft?](../../notes/findings/why-does-the-sims-autopilot-wind-up-in-a-frozen-aircraft.md) How its controllers build up their effort, and what resets them.
- [What happens to the 58P's autopilot while it follows?](../../notes/findings/what-happens-to-the-58ps-autopilot-while-it-follows.md) Start here for the measurements.
- [What happens to the C172's autopilot through quick handovers?](../../notes/findings/what-happens-to-the-c172s-autopilot-through-quick-handovers.md) The push grew with each one, until the aircraft rolled into the water.
- [What happens to the pilot flying's entries when control passes?](../../notes/how-it-works/what-happens-to-the-pilot-flyings-entries-when-control-passes.md) Dual Input sets the trim to the old pilot's value, but an engaged autopilot moves it away again.
- [Why does a following machine not warn about the pilot flying's entries?](../../notes/decisions/why-does-a-following-machine-not-warn-about-the-pilot-flyings-entries.md) Its own autopilot moves the trim.

## Setting its modes and targets

- [How soon does the sim show an autopilot event's effect?](../../notes/findings/how-soon-does-the-sim-show-an-autopilot-events-effect.md) Two or three frames later, on the 58P.
- [When does a write wait?](../../notes/how-it-works/when-does-a-write-wait.md) Dual Input waits out that delay before it uses a toggle.

## Aircraft that use their own

- [Which autopilot events does the A220 take?](../../notes/findings/which-autopilot-events-does-the-a220-take.md) None of the four we tried.
- [What sets the A350's heading?](../../notes/findings/what-sets-the-a350s-heading.md) Its own dial, which overwrites the sim's heading.

[The sim](../sim.md) covers the rest of how it behaves.
