---
title: "A key event is one of the sim's built-in commands, written `K:` in calculator code"
kind: overview
name: Key events
also: ["K:", SimConnect event]
date: 2026-12-17
---

A key event is one of the built-in commands of Microsoft Flight Simulator 2024, such as "set the flaps" or "toggle the beacon". The sim has a fixed list of them, the same for every aircraft, and keyboard keys, joystick buttons, and cockpit switches can all send them.

Notes often call one a K: event, because [calculator code](../../parts/sim/calculator-code.md), the sim's own scripting language, writes it with `K:` in front. `K:HEADING_BUG_SET` sets the autopilot's heading, for example.

Some key events carry values, up to five, always whole numbers. `K:COVER_SET` takes two: which cover, and whether it's on.

The list is shared, but what an event does is up to the aircraft. Simple aircraft often leave it to the sim. Airliners with their own systems may ignore an event or undo it.

Dual Input, which keeps two pilots' cockpits the same, uses key events in both directions:

- **It hears them** through [SimConnect](../../parts/sim/simconnect.md), the sim's interface for outside programs.
- **It sends them.** Those in a profile, the file that lists an aircraft's controls, go from its own module inside the sim, as calculator code. The author writes `K('COVER_SET', 2, value)`. The few Dual Input sends for itself, such as to change the simulation rate, go other ways.

A key event is an action, not a state. A toggle sent to a cockpit that's already different leaves it different, so Dual Input [syncs values](../../notes/why-do-changes-cross-as-values.md) where it can and uses key events to set them.

## Notes about them

- [Which key events does an aircraft ignore through SimConnect?](../../notes/which-key-events-does-an-aircraft-ignore-through-simconnect.md) The Cessna 172's covers ignored one.
- [Which autopilot events does the A220 take?](../../notes/which-autopilot-events-does-the-a220-take.md) None of the four we tried.
- [Why do events and presets go as calculator code?](../../notes/why-do-events-and-presets-go-as-calculator-code.md) It worked in every aircraft we compared.
- [How soon does the sim show an autopilot event's effect?](../../notes/how-soon-does-the-sim-show-an-autopilot-events-effect.md)
- [What does each form of write send?](../../notes/what-does-each-form-of-write-send.md) How a profile turns a value into key events.
- [How does an event entry sync?](../../notes/how-does-an-event-entry-sync.md) For a control with no value to read.

The other kinds of events are [input events](../../parts/sim/input-events.md), which each aircraft names itself, and [HTML events](../../parts/sim/html-events.md), which go to the cockpit's panels.
