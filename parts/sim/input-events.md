---
title: "An input event is a control's own name in MSFS 2024, with presets that act on it, written `B:` in calculator code"
kind: overview
name: Input events
also: ["B:", preset, B event]
date: 2026-12-17
---

An input event is the name an aircraft in Microsoft Flight Simulator 2024 gives one of its own controls, such as a switch or a knob. Calculator code, the sim's own scripting language, writes it with `B:` in front: `(B:ELECTRICAL_Battery_1)` reads the Baron 58P's battery switch.

To move the control, you call one of its presets, named after the input event with an operation added: `(>B:ELECTRICAL_Battery_1_Toggle)` flips that switch. Writing to the bare name did nothing when tried on the 58P.

Dual Input uses input events to see a pilot move a control and to move the same control in the other cockpit. It reads them through [SimConnect](../../parts/sim/simconnect.md), the sim's interface for outside programs, and calls presets from its own module inside the sim. Not every control has one: some aircraft use other kinds of names, such as [key events](../../parts/sim/key-events.md) or [HTML events](../../parts/sim/html-events.md).

## Reading them

- [Does SimConnect list an input event's presets?](../../notes/does-simconnect-list-an-input-events-presets.md) No, only the input events.
- [What does subscribing to an input event report?](../../notes/what-does-subscribing-to-an-input-event-report.md) Each change or press, but not the value at the start.
- [Does the sim report an input event twice?](../../notes/does-the-sim-report-an-input-event-twice.md)
- [How is an input event reported twice filtered?](../../notes/how-is-an-input-event-reported-twice-filtered.md)
- [Which input events fire by themselves?](../../notes/which-input-events-fire-by-themselves.md)

## Calling their presets

- [Why do events and presets go as calculator code?](../../notes/why-do-events-and-presets-go-as-calculator-code.md)
- [Why does fsVarsBVarCall jam an input event?](../../notes/why-does-fsvarsbvarcall-jam-an-input-event.md) The cause is unknown. Dual Input avoids that function because of the jam.
