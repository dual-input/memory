---
name: SimConnect
date: 2026-12-18
---

SimConnect is the interface the sim offers to programs that run outside it. Through it, a program can read the aircraft's values, set them, send commands, and hear when something happens, such as a switch moving or a flight loading.

Dual Input's core, the program that runs on each pilot's PC, uses it to see what the pilot does and to set variables to match the other cockpit.

It can't do everything Dual Input needs. An aircraft may ignore a command sent this way, and some controls can't be moved through it at all. For those, Dual Input has a module of its own inside the sim, which runs [calculator code](calculator-code.md), the sim's scripting language. [How does state sync reach the sim?](../../notes/how-it-works/how-does-state-sync-reach-the-sim.md) shows what goes which way.

## Connecting to it

- [When can a program connect as the sim boots?](../../notes/findings/when-can-a-program-connect-as-the-sim-boots.md) One to four minutes after the sim starts, and each failed try can block for 4.5 seconds.
- [What reaches a program when the sim closes or crashes?](../../notes/findings/what-reaches-a-program-when-the-sim-closes-or-crashes.md) A message for a close, and only the end of the process for a crash.
- [How fast does a value cross between a module and a program?](../../notes/findings/how-fast-does-a-value-cross-between-a-module-and-a-program.md)

## What it reports

- [What does the sim send through a flight load?](../../notes/findings/what-does-the-sim-send-through-a-flight-load.md)

These are about [input events](input-events.md), an aircraft's own names for its switches and knobs.

- [Does SimConnect list an input event's presets?](../../notes/findings/does-simconnect-list-an-input-events-presets.md) No, so Dual Input can't move those controls through it.
- [What does subscribing to an input event report?](../../notes/findings/what-does-subscribing-to-an-input-event-report.md) Each change or press, but not the value at the start.
- [Does the sim report an input event twice?](../../notes/findings/does-the-sim-report-an-input-event-twice.md)

## What happens to what it sends

- [How soon does a write show in the cockpit?](../../notes/findings/how-soon-does-a-write-show-in-the-cockpit.md) Within 2 frames for a simple value.
- [Which key events does an aircraft ignore through SimConnect?](../../notes/findings/which-key-events-does-an-aircraft-ignore-through-simconnect.md) Key events are the sim's standard commands.
- [Why do events and presets go as calculator code?](../../notes/decisions/why-do-events-and-presets-go-as-calculator-code.md)
- [How does a program reach one component's variable?](../../notes/findings/how-does-a-program-reach-one-components-variable.md) By its path, which SimConnect never refuses.

## Catching an event first

- [Masking](simconnect/masking.md): how a program stops a key event before the aircraft acts on it, such as the pilot's own yoke.

## What else it can do

- [Can a program load a flight with nobody at the sim?](../../notes/findings/can-a-program-load-a-flight-with-nobody-at-the-sim.md) It can, but the sim crashed on 5 of about 30 loads.
- [Can a program move the pilot's camera to another seat?](../../notes/findings/can-a-program-move-the-pilots-camera-to-another-seat.md) Through its Camera API, to a seat the aircraft has a view for.
- [Does SimConnect text show the pilot anything?](../../notes/findings/does-simconnect-text-show-the-pilot-anything.md) Nothing they noticed, though the sim answered that it did.

How Dual Input's core uses it is under [the sim connection](../architecture/core/sim-connection.md). The other ways in and out are under [the sim](../sim.md).
