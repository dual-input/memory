---
name: Variables
also: ["A:", "L:", "Z:", "O:", "I:", "L:1:", simvar, LVar, local variable, component variable, instrument variable, sim variables]
date: 2026-12-17
code: [src/platform/sim-variables/src/watches.rs, src/engines/profile-engine/src/names.rs]
---

A variable is a named number the sim keeps, such as the aircraft's altitude or the position of one switch. The letter in front of the name says what kind it is and what it belongs to: the sim, the whole session, one aircraft, or one piece of an aircraft's cockpit.

A profile, the file that tells Dual Input how to sync an aircraft, names a variable to read a control's state and often to set it in the other cockpit. Dual Input's core, its program on each pilot's PC, reads and writes every kind a profile can name through [SimConnect](simconnect.md), the sim's interface for outside programs. [How does state sync reach the sim?](../../notes/how-it-works/how-does-state-sync-reach-the-sim.md) has the other routes.

## The kinds

| Kind | Belongs to | Example | How Dual Input reaches it |
| --- | --- | --- | --- |
| `A:` | The sim. Its own state for an aircraft, from a fixed list the SDK documents, often with an index after a colon | `A:GENERAL ENG MIXTURE LEVER POSITION:1` | `A()` in a profile, which always takes a unit. SimConnect, by the bare name |
| `L:` | Nobody in particular. One table for the whole sim, so every aircraft and add-on sees the same one | `L:BKSQ_MixtureLeverPosition_1` | `L()`. SimConnect, as `L:` and the name |
| `Z:` | One object, such as one aircraft. The SDK also writes it `L:1:` | `Z:Anim_CARGO_LEFT_Position` | `Z()`. SimConnect, as `Z:` and the name |
| `O:` | One component of an aircraft's model, such as one button | `O:CLOCK_DIGITAL_01:INSTRUMENT_CLOCK_OAT_BUTTON:_ButtonAnimVar` | `O()`, with the component's path. SimConnect, as `O:` and the path |
| `I:` | One instrument and every component in it | none tried | No name in a profile. The SDK says SimConnect takes one by path, as an `O:` |

`L:`, `Z:`, and `O:` default to the unit `Number`, and `A:` has none, since its unit sets the scale.

The aircraft's own code creates `L:`, `Z:`, and `O:` variables by using their names, and the sim can't list `Z:` or `O:` ones, so an author finds a `Z:` in the aircraft's files and a component's path in Developer Mode's behaviors debugger. A misspelled name of any of these three isn't an error: the sim makes a new variable, which reads 0, and an `O:` path that names no component reaches one variable that every such path shares.

Dual Input's module inside the sim reads and writes `A:`, `L:`, and `Z:` through the sim's own Vars API, for its own routines, not for profiles. It has no `O:` route.

## Notes about them

- [What is a `Z:` variable?](../../notes/findings/what-is-a-z-variable.md) The same as `L:1:`, and where MSFS 2024's own templates keep their state.
- [How does a program reach one component's variable?](../../notes/findings/how-does-a-program-reach-one-components-variable.md) Through SimConnect, by the component's path, which the sim never refuses.
- [Can a write play a button's press and click?](../../notes/findings/can-a-write-play-a-buttons-press-and-click.md) Yes, through the button's `O:` variable.
- [Why does a switch spring back after it's set from outside?](../../notes/findings/why-does-a-switch-spring-back-after-its-set-from-outside.md) The standby battery's fix sets an `L:` variable that says the switch is held, and the gear advisory button's sets its `O:` time to let go.

What a page in the sim can do with an `L:` variable:

- [Which of the sim's pages can read an `L:` variable?](../../notes/findings/which-of-the-sims-pages-can-read-an-l-variable.md) Those with `SimVar`, which leaves out the menu's.
- [Does a flight load reset an `L:` variable?](../../notes/findings/does-a-flight-load-reset-an-l-variable.md) Yes, to 0, so anything relied on has to be written again.
- [How large a number can an `L:` variable hold?](../../notes/findings/how-large-a-number-can-an-l-variable-hold.md) At least 123,456, and a time in milliseconds read back 0.

Where an aircraft keeps a control in its own `L:` variables rather than the sim's `A:` ones:

- [Where does each aircraft keep its controls?](../../notes/findings/where-does-each-aircraft-keep-its-controls.md)
- [What sets the 58P's mixture?](../../notes/findings/what-sets-the-58ps-mixture.md)
- [What sets the A350's heading?](../../notes/findings/what-sets-the-a350s-heading.md)
- [How fast does the A350 take commands?](../../notes/findings/how-fast-does-the-a350-take-commands.md)
- [How does the Fenix read its knobs?](../../notes/findings/how-does-the-fenix-read-its-knobs.md)
- [What do the Fenix A320's lights show?](../../notes/findings/what-do-the-fenix-a320s-lights-show.md)
- [What do the PA-24's switches move?](../../notes/findings/what-do-the-pa-24s-switches-move.md)

`O:` variables belong to [model behaviors](model-behaviors.md), the code an aircraft's cockpit is built from.

In the code, `src/platform/sim-variables/src/watches.rs` turns each name into what SimConnect takes, and `src/engines/profile-engine/src/names.rs` reads the names in a profile.
