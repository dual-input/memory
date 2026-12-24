---
title: What can a profile name?
about: [profiles, sim/variables, sim/key-events, sim/input-events, sim/html-events]
date: 2026-12-04
code: [src/engines/profile-engine/src/names.rs, src/engines/profile-engine/src/units.rs, src/engines/profile-engine/src/levels.rs, src/engines/sync-engine/src/script.rs, src/platform/routine-host/src/events.rs]
---

A profile can name eight kinds of thing, each with its own call: four kinds of variable, three kinds of event, and a value inside a gauge's JavaScript. A profile is the file that tells Dual Input what to sync in one aircraft, and a name such as `L('BKSQ_MixtureLeverPosition_1')` says what one of those things is. It never reads or sets anything itself, so that [the sync engine sees every write](../decisions/why-do-names-only-name.md).

## The calls

| Call | Names | After the name | Example |
| --- | --- | --- | --- |
| `L(name, unit)` | An [`L:` variable](../../parts/sim/variables.md), one for the whole sim | A unit, `Number` if left out | `L('BKSQ_MixtureLeverPosition_1')` |
| `Z(name, unit)` | A `Z:` variable, one for each aircraft. [The SDK also writes it `L:1:`](../findings/what-is-a-z-variable.md) | A unit, `Number` if left out | `Z('Anim_CARGO_LEFT_Position')` |
| `O(name, unit)` | An `O:` variable, [one component's own](../findings/how-does-a-program-reach-one-components-variable.md), by the component's path, then `:` and the variable | A unit, `Number` if left out | `O('CLOCK_DIGITAL_01:INSTRUMENT_CLOCK_OAT_BUTTON:_ButtonAnimVar')` |
| `A(name, unit)` | An `A:` variable, the sim's own, with its index in the name | A unit, always | `A('GENERAL ENG THROTTLE LEVER POSITION:1', 'Percent')` |
| `B(name, number)` | An [input event](../../parts/sim/input-events.md). Read, its value. Written, the preset the name gives | At most one number, which every write of the preset sends | `B('UNKNOWN_COVER_PITOT_Set', 1)` |
| `K(name, ...values)` | A [key event](../../parts/sim/key-events.md) | Its other values, in the order the SDK documents them | `K('COVER_SET', 2, value)` |
| `H(name)` | An [HTML event](../../parts/sim/html-events.md) | Nothing | `H('bksq_wradar1_radarAlertToggle')` |
| `instrument(key, path)` | A value in a gauge's JavaScript, by the instrument's key and a dotted path from its object | `'string'`, for a value that's text | `instrument('M803', 'topSelectorMode')` |

[Why `A()` always takes a unit](../decisions/why-does-a-always-take-a-unit.md) says why it differs from the other three variables. An `instrument()` reads a number unless `'string'` comes after its path, and may end in `.fallback()`, [which gives it a value where its path leads to nothing](../decisions/why-can-an-instrument-read-take-a-fallback.md). It's a word, where the calls for variables and events are single letters, because the letters are the sim's own: one of ours could clash with one the sim adds later. A path is names separated by dots, whatever each name holds, so `radios.nav-1` and `VOR 1` are paths. `none` names nothing, and `write: none` marks an entry that's only read.

An aircraft's client data, the private block of bytes some airliners such as the PMDG 777 use, has no call. What its bytes mean comes from a layout only that aircraft has.

## Where each can go

The checker refuses a name in a field that doesn't take its kind, with `name-kind`:

| Field | Takes |
| --- | --- |
| A state entry's `read` | `L()`, `Z()`, `O()`, `A()`, `B()`, `instrument()` |
| An event entry's `on` | `B()`, `K()`, `H()`, and `L()`, `Z()`, or `O()` as a pulse, each rise from 0 one press |
| A `write` that's a name, and `ignore` | Every call but `instrument()`, which can be read but never written |
| A `toggle`, the `inc` and `dec` of a stepping write or a count, and a count's `set` | `B()`, `K()`, `H()` |
| A count's `count` | `L()`, `Z()`, `O()`, `A()` |

Two of a name's values go only in some of these:

- **`B()` with a number of its own** goes only where the engine sends a name without the entry's value: a `toggle`, a stepping write's `inc` and `dec`, and `write()` in a function. The Cessna 172's pitot cover flips only when its preset gets 1, and a toggle sends no value, so `toggle: B('UNKNOWN_COVER_PITOT_Set', 1)` gives it one. Anywhere else it fails with `own-value`. It takes one number, since a preset's first value is the only one we've seen used.
- **`value`, or an expression of it,** goes only in a `write` that's a name. Anywhere else it fails with `value-place`.

## Where the written value goes

A write hands a name one value, such as "the battery is now 1". [What each form of write sends](what-does-each-form-of-write-send.md) follows it from there. Inside the name, one rule places it:

- **In a variable,** the unit comes first and the value after it. A text in quotes is the unit, and anything else is the value, so `L('X', Math.round(value))` sets `L:X` in `Number`, and `A('X', 'Percent', value * 100)` sets `A:X` in percent. A variable that holds text names its unit, `'string'`, so a text in quotes is never its value.
- **In a `K()`,** the values go in the order the SDK documents them, and the written value goes where `value` stands, or after all of them when the call has no `value`. `K('COVER_SET', 2)` sends 2, the cover, then the value, as the SDK's "[0]: Cover ID [1]: Boolean" orders them. The SDK's text for `KOHLSMAN_SET` is "[0]: Value to set [1]: Altimeter index", so altimeter 2 is `K('KOHLSMAN_SET', value, 2)`. Written `K('KOHLSMAN_SET', 2)`, it sends 2 as the setting. `value` goes in a name once at most.
- **A text among a `K()`'s values** is the name of one of the aircraft's components, such as an electrical line. It takes letters, digits, and `_` only, since it goes into calculator code inside quotes and a quote would end it.
- **In a `B()` with a number of its own,** that number is what goes, and the entry's value doesn't. `B('X_Set', value)` writes as `B('X_Set')` does.
- **`H()` takes no value.**

Our module inside the sim sends every event and preset [as calculator code](../decisions/why-do-events-and-presets-go-as-calculator-code.md), the sim's own scripting language. It writes a `K:` event's values last to first, and the count of them before the name when there's more than one, so `K('COVER_SET', 2, value)` with 1 runs `1 2 (>K:2:COVER_SET)`. A component's name goes as `'NAME'_n`, from which the sim takes the component's index as it runs the code, as the cockpit's own switch does. `K('ELECTRICAL_LINE_CONNECTION_SET', 'BUS_1_To_AVIONICS_BUS_1', value)` with 1 runs `1 'BUS_1_To_AVIONICS_BUS_1'_n (>K:2:ELECTRICAL_LINE_CONNECTION_SET)`. Since the module writes the count, a `K()` name that starts with one, as `'2:COVER_SET'`, fails the load.

### What we measured

The C172's avionics bus, written by its line's name, was measured on MSFS 2024 on 2026-11-29, in the C172SP Classic Passengers. Its entry reads `A("LINE CONNECTION ON:'BUS_1_To_AVIONICS_BUS_1'_n", 'Bool')` and writes `K('ELECTRICAL_LINE_CONNECTION_SET', 'BUS_1_To_AVIONICS_BUS_1')`. A Run, the profile extension's command that writes one entry in the sim, sent the line's name and then 0, and the line read false. A Run with 1 read true. Each showed before the Run answered. The readings are in `experiments/areas/profiles/results/2026-11-29-c172-avionics-line-by-name.txt`.

The same day, 13 Runs of six kinds of write in the C172 Classic all landed (`experiments/areas/profiles/results/2026-11-29-writes-in-the-sim.txt`):

- `K('KOHLSMAN_SET', Math.round(value * 16), 0)` set 1020.5mb, and 1013.2mb read back as 1013.1875mb, the nearest sixteenth. So the setting goes first and the altimeter's index after it, as the SDK orders them. Before Dual Input, on the Baron 58P, `2 16272 (>K:2:KOHLSMAN_SET)` set altimeter 2 alone, which is the code our module runs for `K('KOHLSMAN_SET', value, 2)` with 16272 (measured on MSFS 2024, 2026-08-29, fsc-editor, `docs/sim-vars/build/v1-log.md`, "The arity probes").
- `K('FUELSYSTEM_PUMP_SET', 1)` moved the fuel pump's switch both ways, with the pump's index first and the value after it.
- `K('COVER_SET', 2, value)` moved the pitot cover, and `K('PITOT_HEAT_SET')`, an event of one value, the pitot heat.
- `K('ELEVATOR_TRIM_SET')` took -3000, which read -3000.18 in `Position 16k`.
- `Z('Anim_CARGO_LEFT_Position')`, written 100 and then 0, read 100 and then 0. Whether the door animates between its ends is unverified.

## What a write line's expression may hold

A `write` that's a name can convert the value on its own line, as `write: K('KOHLSMAN_SET', Math.round(value * 16), 0)`, so a write that only converts needs no function. Each of a call's values is one of:

- **A text in quotes**, which is a unit or a component's name.
- **A number as written.**
- **`value`.**
- **An expression**, which has to use `value` and may use JavaScript's own names, such as `Math.round`, and a property after a dot. `K('X', 2 * 8, value)` fails, since `2 * 8` uses no `value`, and a constant in the value's place stays out until a profile needs one.

An expression can't use the names Dual Input gives a script: `state`, `write()`, `wait()`, `expect()`, or another name call. A line converts the value it's given and is one action, so a write that reads another entry, sends more than one thing, or reads back as another value is a [write function](how-does-a-write-function-run.md). Each of these fails with `line-expression`, at the expression.

YAML reads a colon followed by a space as the start of a map, so a line whose expression holds one, as a ternary's `? 1 : 0` does, goes in a `|` block, which takes a name call as the line does.

## One set of names in the YAML and in a script

A name is JavaScript, and a write function calls the same `L()` and `K()` the YAML does. But the two are read in different places:

- **In the YAML**, the profile engine reads each name itself, with its own parser in `names.rs`, since the core, Dual Input's program on each pilot's PC, runs no TypeScript and has to know what each entry reads. The same code checks it in the editor, the builder, CI, and the core.
- **In a script**, each call is a function the sandbox's prelude defines, which returns a plain description of the name for `write()` to hand the engine. A write line that holds an expression runs there too, as the function `(value) => write(<the line>)`. A function has no `instrument()`: it reads the cockpit through `state`, never through a name.

The two read a variable's unit and value the same way, which `build` in `names.rs`, the prelude's `variable` in `script.rs`, and level 1's declarations in `levels.rs` each do, so they change together. A script builds its names as it runs, where no checker sees them, so the sync engine checks each name a run writes by the same rules the checker uses, and a broken one fails that write. A unit's spelling is checked only in the YAML. In a script, TypeScript offers the SDK's units as they're typed and takes any other text. A script that declares one of the calls fails the build with `reserved-name`.

On a YAML line, a name's texts take single quotes, or double quotes when a text holds more single quotes than double, as a script's strings do. So the avionics line reads `A("LINE CONNECTION ON:'BUS_1_To_AVIONICS_BUS_1'_n", 'Bool')`. A text in the other quotes fails with `quotes`, and [why every profile has one layout](../decisions/why-does-every-profile-have-one-layout.md) says why.

## What fails

[What fails a profile's load](what-fails-a-profiles-load.md) lists every check. For names:

- **`name`**, for a call that doesn't read as one: a unit on `B()` or `H()`; `A()` without one, or with an empty one; `value` twice; `L('1:X')`, whose error names `Z('X')`, since SimConnect reads both as one variable; a count at the start of a `K()` name; an `O()` with no path before its variable, an empty part between its `:`s, or `O:` in front; a component's name with characters other than letters, digits, and `_`; an `instrument()` path with an empty name in it, as `a..b`; a `.fallback()` after any call but `instrument()`, or of the wrong kind; and any other method after a call.
- **`sent-name`**, for an event a profile sends whose name is empty or holds anything but letters, digits, and `_ - . : [ ]`, which our module couldn't fire. A name a profile only reads takes any character, since the sim reports it by its own spelling.
- **`name-kind`**, **`own-value`**, **`value-place`**, and **`line-expression`**, above.
- **`unit-spelling`**, a warning, for a unit a letter or two off one the SDK lists.

The checker can't tell whether a name exists in the aircraft. In a session's flight, the profile extension [marks a name the sim refuses](how-does-the-extension-show-live-values.md#when-a-name-is-wrong), and [checks that each `O()` path names a component](how-does-authoring-check-o-paths.md). It can't tell that the path reaches the button rather than a component above it.

The docs teach every call to authors, in [Functions](https://docs.dualinput.app/profile-authors/functions).

## In the code

`names.rs` holds the calls: `parse` and `build` read one, `Allowed` says which field takes which call, and `expression_problem` checks a write line's expressions. `check.rs` reports what they find. `units.rs` holds the units, from `units.txt`. `PRELUDE` in `src/engines/sync-engine/src/script.rs` defines the calls for scripts, and `key_code` in `src/platform/routine-host/src/events.rs` writes a `K:` event's calculator code.

## History

- 2026-12-04: An `instrument()` took nothing after its `)`, so a path that met `null` or `undefined` always read an error.
- 2026-12-03: No call named an `O:` variable, so a button whose own code sends only an event couldn't have its press played.
- 2026-12-02: A sent event's name took any character, and a name our module couldn't fire loaded and did nothing.
- 2026-11-29: A write line's call took no expression, so converting a value took a function.
- 2026-11-29: A `K()`'s written value went before its other values when the call had no `value`, so `K('KOHLSMAN_SET', 2)` set altimeter 2. Stage 25 put the values in the SDK's order.
- 2026-11-29: A `K()` took only numbers and `value`, so the C172's avionics line couldn't be written, and its entry had `write: none`.
- 2026-11-29: An `instrument()` path took names and whole numbers separated by dots, so a gauge's field named `nav-1` couldn't be read.
- 2026-11-29: A name's texts took single quotes alone outside scripts.
- 2026-11-27: No call named a `Z:` variable, in which MSFS 2024's own behavior templates keep their state.
- 2026-11-27: `B()` took no value, so the C172's pitot cover, which flips only on 1, couldn't be toggled.
- 2026-11-27: A `K:` event went through SimConnect rather than as calculator code, and [the C172's covers ignored it there](../findings/which-key-events-does-an-aircraft-ignore-through-simconnect.md).
