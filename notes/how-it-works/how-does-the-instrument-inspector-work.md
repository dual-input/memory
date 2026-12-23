---
title: How does the instrument inspector work?
about: [profile-extension]
date: 2026-12-04
code: [src/features/authoring/panel/src/inspector.ts, src/features/authoring/core/src/inspecting.rs, tools/profile-builder/src/serve/inspector.rs, tools/profile-builder/src/serve/sim.rs, src/apps/profile-extension/panel/src/inspector.tsx]
---

It lists the values a cockpit gauge holds in its own JavaScript, live from the running sim, and writes the one an author picks into their profile. A profile is the file that tells Dual Input what to sync in an aircraft, and authors write it in VS Code with our [profile extension](../../parts/profile-extension.md).

Most of what a profile reads is a variable the sim knows by name. Some gauges keep a setting only in a field of their own JavaScript, and a profile reads that with `instrument()`, by the instrument's key (the name the sim gives the gauge) and a dotted path to the field:

```yaml
read: instrument('KR87', 'AntMode')
```

The docs teach the call in [Functions](https://docs.dualinput.app/profile-authors/functions). Nothing outside the gauge says which paths there are, so the inspector shows them.

## Opening it

It works while the author is in the flight of a Dual Input session, in the profile that session loaded and the modules it imports. There are two ways in:

- **"Pick from the cockpit"**, a link above each `read:` line that holds an `instrument()`, finished or half typed.
- **"Pick from the cockpit…"**, the first suggestion while typing inside `instrument(`.

It opens in the [Dual Input panel](how-does-the-dual-input-panel-work.md), in the place of Run. If the line already names an instrument the cockpit holds, it opens on that instrument's fields, at the line's path. Otherwise it opens on the list of instruments.

## The list of instruments

Each instrument in the cockpit shows once, by its full key, with "2 panels" beside it if two of the cockpit's pages hold it. The one the author is on gets an outline in the sim, the same box the [display picker](how-does-the-display-picker-work.md) draws. Enter or a click opens it.

## The fields

An instrument's fields show as a tree, in the order the instrument holds them, with their values updating as the gauge runs.

- **An object of 50 rows or fewer starts open**, so an author can flip a switch and watch which row changes. A bigger one starts closed and says "50+ values".
- **Objects that each hold only the next one** share a row, such as `mainScreen._instance`.
- **An object reached twice** shows once, at the first place.
- **An empty field**, `null` or `undefined`, shows muted and can be picked, since it may fill later.
- **Numbers show at most 3 decimals, and text its first 120 characters.** Text over 4,096 characters, the most an `instrument()` reads, shows only its length and can't be picked.

The arrow keys move through the tree and open or close objects. Enter, a double-click, or "Select value" picks a field, Backspace goes back to the instruments, and Esc closes the inspector.

### What isn't in the tree

- **What no path can read:** a value behind a getter, and a name that's empty or holds a dot.
- **Functions and screen elements.** A path can pass through one to a field it holds, but the inspector doesn't list those.
- **What's inside any object that isn't a plain object or an array**, such as a `Map`. It's one row with its class's name, which can't be opened or picked.
- **An array's `length`**, which a path can read. The author types that one by hand.

[What does a cockpit instrument hold in its fields?](../findings/what-does-a-cockpit-instrument-hold-in-its-fields.md) has what we found inside real gauges.

### Common fields

73 field names are hidden until the author unticks "Hide common fields" in the filter menu, whose button counts how many it hides. 71 are the ones the sim's own base classes give every instrument. The other two, `eventBus` and `eventMappings`, are where gauges keep the plumbing of their events. When shown, they come after the instrument's own fields, so the rows above don't move.

The names are a fixed list, `COMMON_FIELDS` in `inspector.ts`. **When a sim update adds a field to those base classes, add it to the list.** Until then it shows as if it were the gauge's own. Don't read the names from the classes as the panel runs: [that crashed the sim](../findings/why-did-the-instrument-inspector-crash-the-sim-on-the-pms50-gtn-750.md).

## What a pick writes

A pick replaces the value of the `read:` line the inspector opened on, as one edit that one undo takes back, and closes the inspector. It writes:

- **The instrument by its identifier alone**, the part of its key before any `|`. If another instrument shares the identifier, or the gauge is a WASM one, it writes the full key. [Which displays does a profile sync?](which-displays-does-a-profile-sync.md) explains both.
- **`'string'` at the end** for a field that holds text.
- **The line's own `.fallback()`**, if it's of the field's kind. One of the other kind would fail the load, so it's dropped. [Why can an instrument() read take a fallback?](../decisions/why-can-an-instrument-read-take-a-fallback.md) says what it's for.
- **The line's comment**, as it was.

A path with a number in it, such as `navRadios.0`, picks by position. If an aircraft update reorders that list, the path reads something else, and the inspector doesn't warn of it.

## How it reads the gauge

A cockpit's gauges run in web pages inside the sim, its panels. While an extension of the core's own release is connected, Dual Input runs a small script, the panel module `inspector`, in every panel ([why every one](../decisions/why-do-all-cockpit-panels-stay-connected-while-authoring.md)). The core, Dual Input's program on the PC, tells the first panel that holds the chosen instrument what to list and which objects are open. Each VS Code window or AI tool has a list of its own.

The module goes through the instrument every 250ms, as often as a session reads an `instrument()`, and sends the list only when something in it changed. With no instrument open, it does nothing.

It's kept small because one GPS holds about 149,000 values:

- It reads only the objects that are open, and counts at most 51 rows of any other.
- It stops at 2,000 reads or 32 KiB of rows. The list then just ends, and closing an object makes room for more. At about 2µs a row, measured on that GPS, a full pass is about 4ms.
- It only reads. It never runs a getter or changes the gauge, and it skips an instrument that has left its page.

An AI tool gets the same lists through the [profile extension](../../parts/profile-extension.md)'s MCP server, which also says when a list was cut short.

## What we left out

- **A finder of the fields that changed after a press.** The one in fsc-editor, our earlier editor for FS Copilot's profiles, was unreliable: what changed by itself differed from run to run. [Why doesn't the extension write entries from a click?](../decisions/why-doesnt-the-extension-write-entries-from-a-click.md) has more of what it found.
- **Search by value.** What a display shows as text may be a number in the gauge.
- **Highlighting a value as it changes.** Live values in the editor don't do it either, and we want both or neither.

## In the code

- `list` in `src/features/authoring/panel/src/inspector.ts` makes the tree, and `inspecting.rs` in the core hands each panel its work.
- `picked` and `edit` in `tools/profile-builder/src/serve/inspector.rs` write the pick. The links and the suggestion are in `sim.rs` beside it.
- What a path can name is decided in three places that must change together: `names` in `inspector.ts`, `instrument_path` in `src/engines/profile-engine/src/names.rs`, and `walk` in `src/platform/sim-variables/panel/src/instrument-reads.ts`.

## History

- 2026-12-04: A pick wrote no `.fallback()`, since an `instrument()` couldn't have one yet.
- 2026-11-29: A path took only identifiers and whole numbers between its dots, so picking a field such as `nav-1` wrote a line the profile refused. Now a path takes any name without a dot.
- 2026-11-29: Only the 71 base-class fields were hidden, and `eventBus` and `eventMappings` showed among the gauge's own. No profile reads those two.
- 2026-11-29: A list cut short said so at its end. That was more than an author needs.
- 2026-11-28: The module took the base classes' field names from their source as it ran, until that turned out to crash the sim.
