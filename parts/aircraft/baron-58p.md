---
name: Baron 58P
also: [58P, Baron, bksq-aircraft-baronpro]
date: 2026-12-18
---

The Baron 58P is a pressurized light aircraft with two piston engines. Dual Input uses the Baron 58P Professional, an add-on for the sim made by Black Square.

The 58P is the aircraft we've tested most, and the one the first version of Dual Input was built around. Two friends flew the first shared flight in it, on 2026-11-11.

The add-on's package, `bksq-aircraft-baronpro`, holds several versions of the Baron. Dual Input's profile, the file that lists the controls to sync, covers only the 58P, whose folder is `bksq-aircraft-baronpropress`. Both pilots must fly that same version. Our measurements are from package version 0.1.1.

## Its autopilot

It's a KFC 150, which is the [sim's own autopilot](../sim/autopilot.md) behind the aircraft's panel.

- [What happens to the 58P's autopilot while it follows?](../../notes/findings/what-happens-to-the-58ps-autopilot-while-it-follows.md) It pushes against an aircraft it can't move, and rolls it when control passes.
- [What made the 58P drift after a handover?](../../notes/findings/what-made-the-58p-drift-after-a-handover.md) A heading bug that Dual Input had jammed, since fixed.
- [What does the 58P's heading bug round to?](../../notes/findings/what-does-the-58ps-heading-bug-round-to.md)
- [When does a write wait?](../../notes/how-it-works/when-does-a-write-wait.md) Its altitude hold and vertical speed mode are the example.
- [How soon does the sim show an autopilot event's effect?](../../notes/findings/how-soon-does-the-sim-show-an-autopilot-events-effect.md)
- [Which autopilot events does the 58P take?](../../notes/findings/which-autopilot-events-does-the-58p-take.md) Separate on and off events for most of its modes.

## As a following aircraft

Dual Input's [flight model](../flight-model.md) was built and measured in the 58P.

- [How closely does a following 58P keep to the flying aircraft?](../../notes/findings/how-closely-does-a-following-58p-keep-to-the-flying-aircraft.md) Within centimeters on the ground, and about 0.7m in flight.
- [What does the 58P do by itself while it's frozen and moved?](../../notes/findings/what-does-the-58p-do-by-itself-while-its-frozen-and-moved.md) It takes its own wheel chocks away, and runs its own engine temperatures.
- [How does the 58P's toe brake read a brake axis event?](../../notes/findings/how-does-the-58ps-toe-brake-read-a-brake-axis-event.md) Along a curve, so a following pilot's brakes read lighter.
- [How late can a pilot's own pitch and roll input be?](../../notes/findings/how-late-can-a-pilots-own-pitch-and-roll-input-be.md) About 150ms, at cruise.

## Its controls and profile

- [What sets the 58P's mixture?](../../notes/findings/what-sets-the-58ps-mixture.md) Its own variables, which overwrite the sim's.
- [Does masking hold back a lever SPAD.neXt drives?](../../notes/findings/does-masking-hold-back-a-lever-spad-next-drives.md) Not its mixture lever, which SPAD.neXt sets through the 58P's own input event.
- [Why does fsVarsBVarCall jam an input event?](../../notes/findings/why-does-fsvarsbvarcall-jam-an-input-event.md) Found on four of the 58P's controls.
- [Which seats does the sim list for an aircraft?](../../notes/findings/which-seats-does-the-sim-list-for-an-aircraft.md) For the 58P, only the pilot's.
- [Can a write play a button's press and click?](../../notes/findings/can-a-write-play-a-buttons-press-and-click.md) Its weather radar's range buttons, which only `H:` events reach, did.
- [What moves the 58P's landing gear?](../../notes/findings/what-moves-the-58ps-landing-gear.md) The sim's own templates, which Dual Input's copy of the model doesn't read.
- [What do the 58P's gauges keep to themselves?](../../notes/findings/what-do-the-58ps-gauges-keep-to-themselves.md) The ADF's, altitude selector's, and radar's settings, and the events that change them.
- [What do the 58P's gauges cost the sim?](../../notes/findings/what-do-the-58ps-gauges-cost-the-sim.md) The weather radar alone runs more JavaScript than all its other gauges together.
- [How long does loading a profile take?](../../notes/findings/how-long-does-loading-a-profile-take.md) The 58P's takes about a millisecond.

The tests use a copy of the profile, `tools/test-profiles/aircraft/bksq-baronpro.yaml`. [About aircraft](../aircraft.md) lists the other aircraft.
