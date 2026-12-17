---
title: Microsoft Flight Simulator 2024, as we've found it behaves
kind: overview
name: The sim
also: [MSFS, simulator]
date: 2026-12-17
---

The sim is Microsoft Flight Simulator 2024, often shortened to MSFS 2024. Dual Input lets two pilots, each running the sim on their own PC, fly one aircraft together. To do that, it has to see what a pilot does in one sim and do the same in the other.

These notes say how the sim behaves when we try that. Its documentation leaves gaps, and some of its functions didn't work as described, so most of what's here was measured. What's particular to one aircraft is under [aircraft](../parts/aircraft.md).

## Ways in and out

- [SimConnect](../parts/sim/simconnect.md): the sim's interface for outside programs. It reads most values and sets variables.
- [Calculator code](../parts/sim/calculator-code.md): the sim's own scripting language, which Dual Input runs from a module inside the sim.

[How does state sync reach the sim?](../notes/how-does-state-sync-reach-the-sim.md) shows which one is used for what, and what small scripts in the cockpit's panels do besides.

## Ways a control can be named

- [Input events](../parts/sim/input-events.md), `B:`: an aircraft's own names for its switches and knobs.
- [Key events](../parts/sim/key-events.md), `K:`: the sim's standard commands, such as "toggle the beacon".
- [HTML events](../parts/sim/html-events.md), `H:`: messages to the cockpit's panels.

## What else it does

- [Loading](../parts/sim/loading.md): what happens between choosing a flight and flying it.
- [Autopilot](../parts/sim/autopilot.md): it keeps flying even when Dual Input holds the aircraft still.
- [How soon does a write show in the cockpit?](../notes/how-soon-does-a-write-show-in-the-cockpit.md)

Most measurements were made from September to December 2026, many of them on version 12.2.282174.999. A sim update can change any of this, so check the date in a note before relying on it.
