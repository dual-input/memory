---
title: SimConnect is the sim's interface for programs outside it, which our core reads and writes through
kind: overview
name: SimConnect
date: 2026-12-17
---

SimConnect is the interface Microsoft Flight Simulator offers to programs that run outside it. Through it, a program can read the aircraft's values, set them, send commands, and hear when something happens, such as a switch moving or a flight loading.

Dual Input's core, the program that runs on each pilot's PC, uses it to see what the pilot does and to set variables to match the other cockpit.

It can't do everything Dual Input needs. An aircraft may ignore a command sent this way, and some controls can't be moved through it at all. For those, Dual Input has a module of its own inside the sim, which runs [calculator code](../../parts/sim/calculator-code.md), the sim's scripting language. [How does state sync reach the sim?](../../notes/how-does-state-sync-reach-the-sim.md) shows what goes which way.

## What it reports

These are about [input events](../../parts/sim/input-events.md), an aircraft's own names for its switches and knobs.

- [Does SimConnect list an input event's presets?](../../notes/does-simconnect-list-an-input-events-presets.md) No, so Dual Input can't move those controls through it.
- [What does subscribing to an input event report?](../../notes/what-does-subscribing-to-an-input-event-report.md) Each change or press, but not the value at the start.
- [Does the sim report an input event twice?](../../notes/does-the-sim-report-an-input-event-twice.md)

## What happens to what it sends

- [How soon does a write show in the cockpit?](../../notes/how-soon-does-a-write-show-in-the-cockpit.md) Within 2 frames for a simple value.
- [Which key events does an aircraft ignore through SimConnect?](../../notes/which-key-events-does-an-aircraft-ignore-through-simconnect.md) Key events are the sim's standard commands.
- [Why do events and presets go as calculator code?](../../notes/why-do-events-and-presets-go-as-calculator-code.md)

In the code, `src/engines/sim-client` turns what the core wants into SimConnect calls, and `src/platform/sim-service` opens the connections. The other ways in and out are under [the sim](../../parts/sim.md).
