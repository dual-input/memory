---
title: What can a routine do in the sim?
about: [architecture/in-the-sim, sim/variables]
date: 2026-12-17
code: [src/platform/routine-host/src/lib.rs, src/platform/routine-host/src/vars.rs, src/platform/routine-host/src/freeze.rs, src/platform/routine-host/src/key.rs, src/platform/routine-host/src/events.rs, src/platform/routine-host/src/camera.rs, src/sim-package/wasm-module/src/aircraft.rs, src/sim-package/wasm-module/src/vars.rs, src/sim-package/wasm-module/src/connection.rs]
---

Read and write the sim's variables, freeze the pilot's aircraft, read the camera, move the flight controls, fire the cockpit's events, and report back to its feature. A routine is a feature's code inside the sim, which runs once a frame in Dual Input's module, the WebAssembly file of ours that the sim runs. It never calls the sim itself. It asks through `Wants`, and the module picks the sim's function that does it.

| A routine calls | To | The sim's function behind it |
| --- | --- | --- |
| `var(name, unit)` | Name a variable, and get a reference to it to keep | `fsVarsGetAVarId` and the like |
| `read(object, var)` | Read it | `fsVarsAVarGet` and the like |
| `write(object, var, value)` | Set it | `fsVarsAVarSet` and the like |
| `freeze()` | Hold the pilot's aircraft still for this frame | `SimConnect_TransmitClientEvent` |
| `camera(referential)` | Read where the camera is | `fsCameraGet` |
| `key(control, value)` | Move the ailerons, elevator, rudder, or a toe brake | `fsEventsTriggerKeyEvent`, or `SimConnect_TransmitClientEvent` with the pilot on foot |
| `fire_h(name)`, `call_preset(name, value)`, `fire_key(name, values)` | Fire an `H:` event, an input event's preset, or a `K:` event | `execute_calculator_code` |
| `report(&value)` | Send its feature in the core a value | `SimConnect_SetClientData` |
| `place(pose)`, `placed()` | Tell the routines after it where the aircraft will be, or ask | None |

- **Reads are answered at once.** Everything else is carried out [once every routine has run](how-does-our-module-run-a-features-routine.md#what-happens-in-each-frame).
- **Everything lasts one frame.** A routine asks again in each frame for whatever should go on.
- **Failures are silent.** A read that fails gives `None`. Nothing says that a write or an event failed.

## Variables

| Kind | What it is | A routine can |
| --- | --- | --- |
| `A:` | The sim's variables of an aircraft or another object | Read and write |
| `E:` | The sim's own, such as `E:SIMULATION RATE` | Only read, since the SDK (1.8.1) has no function to set one |
| `L:` | Shared by everything in the sim | Read and write |
| `Z:` | [An object's own](../findings/what-is-a-z-variable.md) | Read and write |

All of these go through the SDK's Vars API, and all of them are numbers. The object is `USER` for the pilot's aircraft, `AVATAR` for the pilot on foot, or the ID of an object the feature created, which it passes on in its data.

**Seen in the sim:** `Follow`, the routine that moves a following aircraft, writes the pilot's own frozen aircraft and [stayed on its path](how-does-a-following-pc-draw-the-aircraft.md#how-closely-it-follows) in the Baron 58P (2026-11-11). A probe's module had written other objects' `A:` and `Z:` variables before that, and another's an `L:` variable.

**Name each one once.** The Vars API takes IDs, not names, and `Figure` writes up to 35 variables for each figure in every frame. So a routine keeps the reference `var` gives it, and the module looks each ID up once.

- A name the sim doesn't know is looked up again at the next use, since a variable can appear while an aircraft loads.
- `L:` and `Z:` variables are created if they don't exist. The SDK's `fsVarsGetLVarId` only looks, and gives −1 for one nobody has made, so the module calls `fsVarsRegisterLVar` instead.
- When the sim says it has removed or reset its variables, every ID is looked up again. The module of an earlier project of ours heard that when the aircraft changed (2026-08-27).

## The freeze

[Freezing](../../parts/sim/freezing.md) takes three flags on the aircraft: position, altitude, and attitude. While any routine asks, the module reads all three each frame and turns on each one that's off, even if something else turned it off. In the first frame when none asks, it turns off the ones it turned on, and no others.

The three `K:FREEZE_…_SET` events go through the module's own SimConnect connection, to the aircraft's own object ID. The SDK's function for sending an event from a module, `fsEventsTriggerKeyEvent`, takes no object, and with the pilot on foot it froze the pilot. So did an event sent [to object 0](../findings/what-gets-an-event-sent-to-object-0.md). Sent to the aircraft's own ID, it froze the aircraft and left the pilot free to walk (Baron 58P, 2026-12-17).

Each aircraft the sim loads has another ID, so the module asks for it again with each send. The answer comes a frame later, so a new aircraft takes two frames more to freeze.

[What happens when our module stops?](what-happens-when-our-module-stops.md) says everything that lets the aircraft go again.

## The camera

`fsCameraGet` gives where the camera is and which way it points, in the aircraft's frame (`REFERENTIAL_SIMOBJECT`) or the world's (`REFERENTIAL_WORLD`). It gives nothing in a frame with no camera, as there may be during a load.

A routine reads it before any routine moves the aircraft, and [on a following PC that's the only moment it's right](../findings/where-does-the-camera-read-on-a-following-pc.md). A feature that only needs the camera doesn't write a routine for it: `cx.sim().cameras()` in the core runs the module's own, `Camera`.

Two of the angles aren't where their names say. In the SDK's `FsCameraData`, the yaw is in `pbh.b` and the roll in `pbh.h` (measured on 2026-11-17).

## The flight controls

`key` takes a control and a value from −16,383 to 16,383, and sends the matching event, such as `K:AXIS_AILERONS_SET`.

- **Pilot seated:** `fsEventsTriggerKeyEvent`. The 58P's surfaces landed exactly where they were sent (2026-11-11).
- **Pilot on foot,** which the module tells by `E:IS AVATAR`: SimConnect, to the aircraft's own ID. The other way reached the pilot, so a crew member outside saw nothing move (2026-12-17). Nobody has seen it change over as a pilot sits down or gets out.

**On foot, it works only in a routine that also freezes.** The module asks for the aircraft's ID only when it sends a freeze. Without one, the event goes the seated way and reaches the pilot. `Follow`, the only routine that uses `key`, always freezes.

An aircraft whose own code takes these events first [may not move its controls](how-does-a-following-pc-draw-the-aircraft.md#known-limits).

## Events and presets

[HTML events](../../parts/sim/html-events.md) (`H:`), [input events'](../../parts/sim/input-events.md) presets (`B:`), and [key events](../../parts/sim/key-events.md) (`K:`) all go as calculator code, the sim's own scripting language. [Why](../decisions/why-do-events-and-presets-go-as-calculator-code.md) has the tests behind that, and what each kind looks like as code.

Only `Events` uses them today, for the names in [profiles](../../parts/profiles.md), so a feature reaches them through [`sim-variables`](how-does-sim-variables-share-watches-and-actions.md) in the core, without a routine of its own.

- **They fire in the order they were asked for,** all three kinds together.
- **A name goes into the code as it is.** So one with anything but plain letters, digits, and `_ - . : [ ]` fires nothing. The profile engine refuses the same names earlier, in `src/engines/profile-engine/src/names.rs`, and the two have to change together.
- **A preset's value has to be a real number.** `NaN` or an infinity calls nothing.

## Reports

`report` sends the routine's one kind of report through [a slot of its own](how-does-our-module-run-a-features-routine.md#how-a-routine-reports-back). The module writes it with SimConnect, the same way it writes its status. `Lead`'s and `Camera`'s have gone that way in the sim since November 2026.

## What it can't do

- **Create or remove an object.** Its feature does that from the core, with `cx.sim()`, and hands it the ID.
- **Hear the pilot's input or the sim's events.** The core listens for those.
- **Know about the session.** It knows only what its feature tells it.

A routine that needs something new gets a method on `Wants` and one on the `Sim` trait. The module carries that out in `src/sim-package/wasm-module/src/aircraft.rs`, and the bench's stand-in for the sim in `src/engines/stand-in-sim`. For another flight control, it's `Key` in `key.rs`, `Sim::key`, `axis_event`, and the `axes` list in `aircraft.rs`, the list of `KEY_AXIS_` names in the module's `build.rs`, and `move_control` in the stand-in's `src/sim.rs`. The compiler doesn't catch one left out of `axes`, which then does nothing with the pilot on foot.

## What isn't known

- **What the camera's `fov` measures.** We take it as the height of the view in radians, as [SimConnect's camera reading](../findings/what-does-simconnects-camera-reading-give.md) gives it. The clicks we've checked compared two readings of the same number, so a wrong one wouldn't have shown. One click on a target whose place is known would.
- **Variables with an index,** such as `A:GENERAL ENG RPM:1`. No routine reads one, and the module passes the sim no index, so try one before you count on it.

## History

- 2026-12-17: The freeze went to object 0, and the flight controls always went through `fsEventsTriggerKeyEvent`. With the pilot on foot, both reached the pilot instead of the aircraft.
- 2026-12-06: The freeze went through `fsEventsTriggerKeyEvent`, which held a pilot on foot still.
