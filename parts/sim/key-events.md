---
name: Key events
also: ["K:", SimConnect event]
date: 2026-12-18
---

A key event is one of the sim's built-in commands, such as "set the flaps" or "toggle the beacon". The sim has a fixed list of them, the same for every aircraft, and keyboard keys, joystick buttons, and cockpit switches can all send them.

Notes often call one a K: event, because [calculator code](calculator-code.md), the sim's own scripting language, writes it with `K:` in front. `K:HEADING_BUG_SET` sets the autopilot's heading, for example.

Some key events carry values, up to five, always whole numbers. `K:COVER_SET` takes two: which cover, and whether it's on.

The list is shared, but what an event does is up to the aircraft. Simple aircraft often leave it to the sim. Airliners with their own systems may ignore an event or undo it.

Dual Input uses key events in both directions:

- **It hears them** through [SimConnect](simconnect.md), the sim's interface for outside programs.
- **It sends them.** Those in a profile, the file that lists an aircraft's controls, go from its own module inside the sim, as calculator code. The author writes `K('COVER_SET', 2, value)`. The few Dual Input sends for itself, such as to change the simulation rate, go other ways.

A key event is an action, not a state. A toggle sent to a cockpit that's already different leaves it different, so Dual Input [syncs values](../../notes/decisions/why-do-changes-cross-as-values.md) where it can and uses key events to set them.

## Notes about them

- [Which key events does an aircraft ignore through SimConnect?](../../notes/findings/which-key-events-does-an-aircraft-ignore-through-simconnect.md) The Cessna 172's covers ignored one.
- [Which autopilot events does the A220 take?](../../notes/findings/which-autopilot-events-does-the-a220-take.md) None of the four we tried.
- [Why do events and presets go as calculator code?](../../notes/decisions/why-do-events-and-presets-go-as-calculator-code.md) It worked in every aircraft we compared.
- [How soon does the sim show an autopilot event's effect?](../../notes/findings/how-soon-does-the-sim-show-an-autopilot-events-effect.md)
- [What do the PA-24's switches move?](../../notes/findings/what-do-the-pa-24s-switches-move.md) Its beacon switched off on an event another program had hidden from the programs after it.
- [What does each form of write send?](../../notes/how-it-works/what-does-each-form-of-write-send.md) How a profile turns a value into key events.
- [How does an event entry sync?](../../notes/how-it-works/how-does-an-event-entry-sync.md) For a control with no value to read.
- [How does the 58P's toe brake read a brake axis event?](../../notes/findings/how-does-the-58ps-toe-brake-read-a-brake-axis-event.md) Along a curve, not a straight line.
- [Can a program set the sim's rate, time, and date?](../../notes/findings/can-a-program-set-the-sims-rate-time-and-date.md) `K:SIM_RATE_SET` does nothing, and `K:ZULU_DAY_SET` takes a day of the year.
- A program can catch a key event before the aircraft gets it, by [masking](simconnect/masking.md).

The other kinds of events are [input events](input-events.md), which each aircraft names itself, and [HTML events](html-events.md), which go to the cockpit's panels.
