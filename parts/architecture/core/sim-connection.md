---
name: Sim connection
also: [sim seam, sim edge, sim-edge, sim client, sim-client, sim service, sim-service, sim awareness, sim-awareness, aircraft awareness, SimConnect.dll, simconnect-types, SimCall, SimEvent, SimChanged, AircraftChanged, on_sim, cx.sim, stage, Closed, Starting, Menu, Flying, crash or close]
date: 2026-12-24
code: [src/engines/sim-edge/, src/engines/sim-client/, src/engines/sim-awareness/, src/engines/simconnect-types/, src/platform/sim-service/, src/apps/core/src/edges/sim.rs]
replaces: [record/areas/core/03-sim-seam-and-wasm-module.md, record/areas/core/log.md]
---

The sim connection is how the core, the Dual Input program on each pilot's PC, talks to Microsoft Flight Simulator. Through it the core reads the pilot's aircraft and sets its controls, and knows whether the sim is at its menu, loading, flying, or closed.

It goes through [SimConnect](../../sim/simconnect.md), the interface the sim offers to programs outside it. The core finds the sim by itself when it starts, connects once the sim allows it, and connects again if a connection is lost. Each feature of Dual Input, such as the one that syncs switches, asks for what it needs on a connection of its own. From what the sim reports, the core works out what the sim is doing and which aircraft is loaded, and every feature reads that from one place.

Some things don't go this way, because code inside the sim does them better. That code is [Dual Input in the sim](../in-the-sim.md).

## Which crate does what

A crate is one package of Rust code. A call goes down the first three to the sim, and what the sim answers comes back up.

| Crate | What it does |
| --- | --- |
| `sim-service` | What features call. It opens and closes the connections, hands each answer to the feature that asked, and finds the loaded aircraft's package |
| `sim-client` | Turns a feature's call into SimConnect's calls, and makes sense of SimConnect's messages |
| `sim-edge` | One thread that makes the calls and hands up what comes back. It's the only crate in the core that calls SimConnect itself |
| `sim-awareness` | Works out from the sim's signals whether it's at the menu, loading, or flying, in which aircraft, and how it ended |

`simconnect-types` holds SimConnect's own types, generated from the sim's development kit. On the bench, where several cores run on one PC with no sim, `src/engines/stand-in-sim` takes the edge's place.

The line between `sim-edge` and the rest is called the *sim seam* in the code and the old record. Everything above it runs on the core's one deciding thread, so [a recording](../recording.md) of what the sim sent replays exactly.

The sim connection is part of [the core](../core.md).

## Start here

- [How does the core connect to the sim?](../../../notes/how-it-works/how-does-the-core-connect-to-the-sim.md)
- [How does a feature call the sim?](../../../notes/how-it-works/how-does-a-feature-call-the-sim.md) For whoever writes one.
- [How does the core know what the sim is doing?](../../../notes/how-it-works/how-does-the-core-know-what-the-sim-is-doing.md)
- [How does the core know which aircraft is loaded?](../../../notes/how-it-works/how-does-the-core-know-which-aircraft-is-loaded.md)
- [Why does each feature have its own connection to the sim?](../../../notes/decisions/why-does-each-feature-have-its-own-connection-to-the-sim.md)

## What we measured in the sim

- [When can a program connect as the sim boots?](../../../notes/findings/when-can-a-program-connect-as-the-sim-boots.md)
- [What does the sim send through a flight load?](../../../notes/findings/what-does-the-sim-send-through-a-flight-load.md)
- [What reaches a program when the sim closes or crashes?](../../../notes/findings/what-reaches-a-program-when-the-sim-closes-or-crashes.md)
- [Does clearing a notification group cut off another?](../../../notes/findings/does-clearing-a-notification-group-cut-off-another.md)

## Built on it

- [How does sim-variables share watches and actions?](../../../notes/how-it-works/how-does-sim-variables-share-watches-and-actions.md) The names a profile uses go through it.
- [How does state sync reach the sim?](../../../notes/how-it-works/how-does-state-sync-reach-the-sim.md)
- [How does a page in the sim find and join the core?](../../../notes/how-it-works/how-does-a-page-in-the-sim-find-and-join-the-core.md) By an announcement the core makes over SimConnect.
- [How does a program get its mask ahead of an aircraft's?](../../../notes/findings/how-does-a-program-get-its-mask-ahead-of-an-aircrafts.md) A mask keeps a pilot's own input from the aircraft, and it's why the core connects as early as it can.
