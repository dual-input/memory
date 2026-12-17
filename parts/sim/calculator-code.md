---
name: Calculator code
also: [RPN, execute_calculator_code]
date: 2026-12-17
---

Calculator code, also called RPN, is the small programming language built into the sim. Aircraft makers write what a cockpit switch does in it, and Dual Input uses it to work the same switches in the other pilot's cockpit.

Values come first and the action comes last. This line puts the Cessna 172's pitot cover on:

```text
1 2 (>K:2:COVER_SET)
```

`1` means "on" and the first `2` is the cover's number. The part in brackets sends the event `COVER_SET`, and the `2:` in it says the event takes two values. `>` means "send" or "set". Without it, brackets read a value, as in `(A:COVER ON:2, Bool)`.

The letter before the colon says what kind of name follows. Dual Input sends three kinds this way:

- `K:` is a [key event](key-events.md), one of the sim's built-in commands.
- `B:` is an [input event](input-events.md), the aircraft's own name for one of its controls.
- `H:` is an [HTML event](html-events.md), a message to the cockpit's panels.

Only code inside the sim can run calculator code, so Dual Input's WASM module, a small program the sim loads, does it. People who write profiles, the files that list an aircraft's controls, never write calculator code. They write `K('COVER_SET', 2, value)`, and the module builds the line.

Calculator code doesn't report a name the aircraft lacks. A misspelled event does nothing, silently.

The sim's SDK (1.7.3) marks the function that runs it, `execute_calculator_code`, as deprecated, so a later version of the sim could drop it.

## Notes about it

- [Why do events and presets go as calculator code?](../../notes/decisions/why-do-events-and-presets-go-as-calculator-code.md) It's the one way we've seen work for all three kinds.
- [How does a WASM module fire an H: event?](../../notes/findings/how-does-a-wasm-module-fire-an-h-event.md) Calculator code worked where the SDK's own function didn't.
- [Which key events does an aircraft ignore through SimConnect?](../../notes/findings/which-key-events-does-an-aircraft-ignore-through-simconnect.md) The Cessna's covers moved only for calculator code.
- [Why does fsVarsBVarCall jam an input event?](../../notes/findings/why-does-fsvarsbvarcall-jam-an-input-event.md) It's the function calculator code replaced.
- [How does state sync reach the sim?](../../notes/how-it-works/how-does-state-sync-reach-the-sim.md) It shows what goes as calculator code and what doesn't.
- [Can a program set the 777's fuel and payload?](../../notes/findings/can-a-program-set-the-777s-fuel-and-payload.md) An `A:` write in calculator code changes nothing without its unit.
- [Can calculator code reach an input event with `[UID]` in its name?](../../notes/findings/can-calculator-code-reach-an-input-event-with-uid-in-its-name.md) Yes, in either spelling.
