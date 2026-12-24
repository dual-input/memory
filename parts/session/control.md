---
name: Control
also: [take control, take-control, pilot flying, PF, pilot monitoring, PM, flying machine, handover, who flies, control value, generation, take-control key, bound key, hold, cue]
date: 2026-12-24
code: [src/platform/session/src/control.rs, src/features/take-control]
replaces: [record/areas/control/01-take-control.md, record/areas/control/log.md, record/decisions/006-core-catches-take-control-input.md, record/decisions/036-control-is-one-value.md, record/decisions/037-while-a-link-is-lost.md, record/decisions/059-control-changes-only-through-its-key.md]
---

Control is who flies. One pilot at a time is the pilot flying, everyone else's aircraft follows theirs, and once the flight has started, any other pilot in it can take over without asking.

They take it by holding a button in the EFB app, Dual Input's app on the sim's tablet, or with a key or flight-hardware button they've bound. Control also passes by itself when the pilot flying leaves, but not when their connection drops. The docs show pilots how to use it, in [Who flies](https://docs.dualinput.app/pilots/who-flies).

It's part of [the session](../session.md), what a crew flies in.

## Who flies

- [Who flies, and when does control pass?](../../notes/how-it-works/who-flies-and-when-does-control-pass.md)
- [Why is control one value?](../../notes/decisions/why-is-control-one-value.md) How every PC agrees on who flies, even when two pilots take control at once.

## Taking control

- [How does a pilot take control?](../../notes/how-it-works/how-does-a-pilot-take-control.md) The button, the bound key, and when a press is refused.
- [Why does the core catch the take-control key?](../../notes/decisions/why-does-the-core-catch-the-take-control-key.md)
- [How does the helper read a bound key or button?](../../notes/how-it-works/how-does-the-helper-read-a-bound-key-or-button.md)

## What the pilots hear and see

- [Why does a change of control play a cue and no voice?](../../notes/decisions/why-does-a-change-of-control-play-a-cue-and-no-voice.md)
- [How long does a take-control press take to be heard?](../../notes/findings/how-long-does-a-take-control-press-take-to-be-heard.md)

## What happens in the cockpit as control passes

- [What does the aircraft do as control passes?](../../notes/how-it-works/what-does-the-aircraft-do-as-control-passes.md)
- [What happens to the pilot flying's entries when control passes?](../../notes/how-it-works/what-happens-to-the-pilot-flyings-entries-when-control-passes.md) The engine levers and the trim.
- [What does a change of control drop?](../../notes/how-it-works/what-does-a-change-of-control-drop.md) What the old pilot flying did that the new one's PC never got.

## When a connection drops

- [What happens while the link to the pilot flying is lost?](../../notes/how-it-works/what-happens-while-the-link-to-the-pilot-flying-is-lost.md)

## Control by voice, an idea not built

- [What could recognize Dual Input's voice phrases?](../../notes/findings/what-could-recognize-dual-inputs-voice-phrases.md)
