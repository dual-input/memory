---
title: Do writes to two variables keep their order?
about: [sim/simconnect, sync/engine/writes]
date: 2026-11-10
type: test
status: new
minor: true
needs: [sim]
---

Dual Input sends its writes to the sim in order, but we haven't tested whether an aircraft sees them in that order in two cases:

- two writes to different variables;
- a write to a variable and an event, such as a switch and the message that tells the aircraft the switch has moved.

It matters where one control depends on another. A [catch-up](../how-it-works/in-what-order-does-a-catch-up-write.md) relies on the order when it turns the battery on before the things that need it. A profile's author relies on it when a write function sets a switch and then fires an event. If the event came first, the aircraft would act on the switch's old position.

What we know so far:

- **Two writes to one variable** [keep their order](../findings/how-soon-does-a-write-show-in-the-cockpit.md), on all six aircraft we tried.
- **Two events** keep theirs too. We saw it with two autopilot events in the Baron 58P.
- **A variable and an event** [take different routes](../how-it-works/how-does-state-sync-reach-the-sim.md). The variable goes through [SimConnect](../../parts/sim/simconnect.md), the sim's interface for outside programs, and the event through Dual Input's own module inside the sim. We know of nothing that promises their order.

For the last case, we have one result each way round:

- **The variable first:** the [L-1011's fuel pump](../findings/how-do-the-l-1011s-fuel-pumps-turn-on.md) needs its switch set and then the event `H:FUEL`. It worked in the one run where both arrived, on 2026-11-10.
- **The event first:** the order didn't hold for the gear advisory button of a [Cessna 172](../../parts/aircraft/c172.md) on floats, on 2026-12-05. We sent the event that presses the button, `B:LANDING_GEAR_ADVISORY_ACKNOWLEDGE_Set`, and then a variable that sets how long it stays down. The press took effect last and wrote its own time over ours. With a wait of 2 frames between them, it worked. The entry is `gear_advisory_acknowledge` in `tools/test-profiles/aircraft/asobo-c172sp.yaml`.
