---
title: Can a write play a button's press and click?
about: [sim/model-behaviors, aircraft/c172, aircraft/baron-58p]
date: 2026-12-03
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, asobo_c172sp, bksq-aircraft-baronpro with no version recorded]
code: [experiments/areas/profiles/p24-component-paths.mjs, experiments/areas/profiles/p25-press-sitting.mjs, experiments/areas/profiles/p26-reach-sitting.mjs, experiments/areas/profiles/p27-module-sitting.mjs]
---

Yes. Writing the button's own variable, `O:_ButtonAnimVar`, through SimConnect, the sim's interface for outside programs, moves the button and plays its click, and runs none of the button's code, so nothing else happens in the cockpit. It worked in the Cessna 172 and in the Baron 58P, on a button that only an `H:` event reaches.

This matters for the other pilot's cockpit. When Dual Input syncs a button through its input event, the aircraft's own name for the control, the button moves and clicks there. When it can reach the control only through an `H:` event, a `K:` event, or an `L:` variable, the change lands with the button still and silent. A profile, the file that tells Dual Input how to sync an aircraft, can now add the press with a write to `O()` beside the one that does the work.

Measured on MSFS 2024 12.2.282174.999 on 2026-12-02 and 2026-12-03, one of us watching and listening at each press, cued by beeps, in the C172SP Classic Passengers and the Black Square Baron 58P Professional.

## How a push button plays its press

Developer Mode's behaviors debugger showed how the C172 Classic's clock, an M803, plays a press. The clock is an attachment of its own, and its OAT button is the component at `CLOCK_DIGITAL_01:INSTRUMENT_CLOCK_OAT_BUTTON`, built from Asobo's template `ASOBO_GT_Push_Button`:

- The button's animation is `100 (O:_ButtonAnimVar) *`: 1 is fully pressed.
- Ten times a second, its code takes 0.2 off `_ButtonAnimVar`, down to 0.
- The animation plays the sound `CLOCK_PUSH_BUTTON_ON` as it passes 10% going in, and `CLOCK_PUSH_BUTTON_OFF` as it passes 50% coming back.
- A mouse click runs `1 (>O:_ButtonAnimVar) (>B:INSTRUMENT_Clock_OAT_Push)`, and the input event's press writes the same `1 (>O:_ButtonAnimVar)` (read in the sim's `fs-base-aircraft-common`, `ModelBehaviorDefs\Asobo\Inputs\Generic.xml`, `ASOBO_GIE_Anim_Handling`).

So the click is a sound on the animation, and the variable plays both, while the event that does the button's work is sent only by the click's own code. How a program finds and reaches a component's path is in [how does a program reach one component's variable?](how-does-a-program-reach-one-components-variable.md)

## What a write did

| Button | Write through SimConnect | What happened |
| --- | --- | --- |
| C172 clock, OAT | 1 | Moved and clicked, as the input event's press does. The variable fell 1, 0.8, 0.6, 0.4, 0.2, 0 |
| C172 clock, Select, `CLOCK_DIGITAL_01:INSTRUMENT_CLOCK_SELECT_BUTTON` | 1 | Clicked and fell the same way, but the button looked still. Whether it moves on a mouse click we didn't check |
| C172 GNS 530, CLR, `AS530:AS530_PUSH_CLEAR_1` | 1 | Moved 1% of its travel, which we couldn't see |
| C172 GNS 530, CLR | 100 | Pressed and clicked |
| Baron weather radar, range up and range down, `AVIONICS:WeatherRadar:RadarRangeUp` and `RadarRangeDown` | 1 | Each pressed and clicked, and the radar's range stayed |

The clock's display didn't change on any press, but it also didn't move on a direct `H:oclock_oat` in the same flight, so it can't show whether a write sent an event. The Baron's radar can: its range buttons do nothing on a click but send `H:bksq_wradar1_radarRangeInc` or `H:bksq_wradar1_radarRangeDec` (read in `bksq-aircraft-baronpro`, `BaronProfessional_Base_INT.xml`), and the range stayed put.

## The template sets the scale

What a press's value is depends on the template, not on the variable's name. The GNS 530's CLR button is `ASOBO_GT_Push_Button_Timed`, whose animation runs `(O:_ButtonAnimVar)` from 0 to 100, where the clock's `ASOBO_GT_Push_Button` multiplies it by 100 (read in the sim's `fs-base-aircraft-common`, `ModelBehaviorDefs\Asobo\Generic\Complex\PushButton.xml`, and `ModelBehaviorDefs\Asobo\GPS\AS430.xml`, whose CLR button adds `_Timed`). So a press is 1 on one button and 100 on another. The behaviors debugger's animation code shows which a button has.

## What else we tried

None of these played a press:

- **Calculator code**, the sim's scripting language, writing the clock's `_ButtonAnimVar` from another program's module inside the sim. It did nothing, and read 0 where SimConnect had written.
- **Playing the sound alone**: `Coherent.call('PLAY_INSTRUMENT_SOUND', 'gns530_push_button_on')` from the GNS 530's panel or the KR87's, and `SimVar.SetSimVarValue('W:gns530_push_button_on', 'number', 1)` from the GNS 530's. Each call resolved, and nothing was heard.
- **Anything else in the sim's interfaces.** None of the 430 `Coherent.call` and `Coherent.trigger` names in the sim's `fs-base-*` JavaScript sets a component's variable or plays an animation, and `SimConnect.h` has nothing for a component beyond data definitions (MSFS 2024 SDK 1.8.1).

A module inside the sim can press a button through the sim's Vars API, `fsVarsRegisterOVar` and `fsVarsOVarSet`, which pressed and clicked the clock's OAT button twice. In the Baron the same calls found no component at all, so only SimConnect worked in both.

One idea is untried: a copy of a shared template in a package of ours, with a trigger of our own. It would change every aircraft that uses the template, and a sim update to the template would meet our stale copy.

## Where the runs are

The probes are `p24-component-paths.mjs`, `p25-press-sitting.mjs`, `p26-reach-sitting.mjs`, and `p27-module-sitting.mjs`, in `experiments/areas/profiles/`, and their runs are in `results/` there. p26's first `sit` and first `watch press` came before we knew where to look and before we wrote 100 to the CLR button, so the later runs are the ones this rests on.
