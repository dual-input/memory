---
title: "An HTML event goes to the JavaScript instruments in the cockpit's panels, written `H:` in calculator code"
kind: overview
name: HTML events
also: ["H:", OnInteractionEvent]
date: 2026-12-17
---

An HTML event is a short message that tells a cockpit's instruments something happened, such as "the ADF radio's SET RST button was pressed". Many instruments in Microsoft Flight Simulator 2024 are web pages written in HTML and JavaScript, and these messages are how the aircraft's buttons talk to them.

Notes usually call one an H: event, because [calculator code](../../parts/sim/calculator-code.md), the sim's own scripting language, writes it with `H:` in front. `(>H:adf_SetRst)` is that button press in the Baron 58P. The instrument's JavaScript gets it in a function called `onInteractionEvent`, as `adf_SetRst`, without the `H:`.

An H: event is only a name. It carries no value, and nothing can be read back afterwards. The sim has no list of them either, so people find them in the aircraft's files or by watching what a button sends.

Dual Input keeps two pilots' cockpits the same, so it has to do two things with these events:

- **Hear one** when a pilot presses a button. Only JavaScript in the cockpit's panels receives H: events, so Dual Input runs a small listener in one panel.
- **Fire the same one** in the other cockpit. Dual Input's WASM module, a small program inside the sim, does this.

Because there's no value to compare, Dual Input can't check that the event had its effect. Where a control also has a value that can be read, syncing that value is safer.

## Notes about them

- [How does a WASM module fire an H: event?](../../notes/how-does-a-wasm-module-fire-an-h-event.md) With calculator code. The SDK's own function failed.
- [Why does one panel hear every H: event?](../../notes/why-does-one-panel-hear-every-h-event.md) So that each press counts once.
- [How does an event entry sync?](../../notes/how-does-an-event-entry-sync.md) What happens between hearing an event and firing it on the other PC.
- [How do the L-1011's fuel pumps turn on?](../../notes/how-do-the-l-1011s-fuel-pumps-turn-on.md) An example that needs a switch and an H: event together.
- [Why do changes cross as values?](../../notes/why-do-changes-cross-as-values.md) Why repeating an event is the second choice.

The sim's other kinds of events are [key events](../../parts/sim/key-events.md) and [input events](../../parts/sim/input-events.md).
