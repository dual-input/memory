---
title: Which displays does a profile sync?
about: [profiles]
date: 2026-12-23
code: [src/engines/profile-engine/src/features/pointer_sync.rs, src/engines/profile-engine/src/names.rs, tools/profile-builder/src/serve/displays.rs]
---

The ones its `displays` block lists, and no others. A display here is a screen in the cockpit that a pilot clicks, such as a GPS or a tablet. When a pilot presses, holds, or drags on a listed one, pointer sync, the part of Dual Input that plays presses, plays the same press at the same spot on the other pilots' displays. The C172's two IFD screens, listed for every variant:

```yaml
displays:
  - wt-ifd_1
  - wt-ifd_2
```

Each item names a display by its key, the name the sim gives the instrument on a cockpit panel. A key is an identifier, then sometimes `|` and a query, as the A220's navigation display is `DisplayUnits|config=N324DU` on the livery N324DU. These are the keys our FS Copilot fork's `pointer:` took. [Displays](https://docs.dualinput.app/profile-authors/displays) is the docs' page on the block.

## An identifier or a full key

`key_names` in `names.rs` decides whether an item names an instrument:

- **An identifier alone**, as `DisplayUnits`, names every instrument whose key starts with it, whatever its query. That survives liveries: in our FS Copilot fork, a press opted in by `DisplayUnits` alone drove the A220's navigation display on N324DU, where `DisplayUnits|config=Default` would have named nothing.
- **A full key**, anything with a `|` in it, names exactly that instrument. It's for an identifier several instruments share, such as the A220's CTPs, MKPs, and FCPs, where only the full key says which one.

## A panel that isn't listed

It gets no replayed presses. So the format has no list of displays to leave out, as FS Copilot's `ignore:` is. A display the loaded aircraft doesn't have never shows up, so an item for it does nothing. The same goes for a module's display in a cockpit without that instrument.

## A display's variants

A [variant](../../parts/profiles/variants.md) is a version of the aircraft the profile names, such as the C172 with the IFD. To sync a display in some variants only, write it as a key with `variants` below it:

```yaml
displays:
  - wt-ifd_1:
      variants: ifd
  - AS1000_PFD:
      variants: [g1000, -skis]
```

The C172's profile writes both IFD screens this way, each with `variants: ifd`. The list works as an entry's does: [Which variants does an aircraft carry?](which-variants-does-an-aircraft-carry.md) says when one applies. `variants` is the only field a display takes. An item written as a key needs its dash, and holds one key.

- **Named twice**, a display applies wherever either item does, since one list can't always say "where this or that applies". The profile keeps both items, and `resolve` in `pointer_sync.rs` gives the aircraft the key once.
- **In a module**, a display can't name variants, since a module is shared between aircraft and doesn't know their variant IDs. It applies where the imports that bring the module do. [What does importing a module bring?](what-does-importing-a-module-bring.md) has the rules.
## `WasmInstrument|` displays

Most cockpit displays are web pages the sim draws, but some are WASM instruments, compiled code whose keys all start with the identifier `WasmInstrument`. A profile can list one as it lists any display, and it loads with no error or warning.

We decided that on 2026-11-26. Until then a `WasmInstrument` display failed the load, on the word of our FS Copilot fork, which says the sim ignores pressed positions on such panels. That held for the iniBuilds A350, where the fork measured it. But the fork's A380 pressed at the position sent once its display was told the mouse had entered it. Nobody has measured Dual Input's own pointer sync on one. Whether a WASM instrument takes a replayed press depends on how its aircraft builds it, so the profile's author tries it in their aircraft. Some may not sync.

A fair test needs care. Dual Input sends no mouse-enter event. Without one, the fork's A380 pressed only while the receiving pilot's own cursor was on that display, or while their sim wasn't the window in front. So a test only tells something with the receiving pilot's cursor on another display and their sim in front.

## The display picker

The profile extension, which authors write profiles in, has a [display picker](how-does-the-display-picker-work.md), a list of the loaded cockpit's displays that writes the ticked ones into the block (`displays.rs`):

- An identifier only one instrument holds is one row, and writes the identifier alone, so it survives liveries.
- An identifier several instruments share is a heading, with a row under it for each full key. Ticking the heading ticks them all, and once all are ticked, the picker writes the identifier alone.
- A WASM instrument's row writes its full key, as `WasmInstrument|wasm_module=Gauge/TDSGTNXiGaugeModule.wasm&wasm_gauge=GTNXI750U1`. `WasmInstrument` alone would name every WASM instrument the aircraft has, including ones on panels the sim hasn't loaded, and a livery doesn't change a WASM instrument's query. So several of them share a heading like any others, but each ticked one writes its full key, even once all are ticked. A `WasmInstrument` already in the block gives way to those full keys, which keep its `variants`.
- A display the block names that no panel holds, as on a panel the sim hasn't loaded, stays in the block, since the picker can't show it.
- Each display keeps its `variants`, even when the picker writes its key another way, as `KAS297B_1` for `KAS297B_1|Index=1`. A display it adds applies to every variant.

### Its known limit

The picker ticks a row by the display's name and ignores its `variants`. So a display limited to other variants shows ticked whenever the loaded cockpit has its panel, and unticking it takes it out of every variant.

## History

- 2026-12-23: Once several WASM instruments were all ticked, the picker wrote `WasmInstrument` alone, which named every WASM instrument the aircraft has. The rule was older than ticking one, and the fix for a lone one missed it.
- 2026-12-04: A display's list of variants was the field `only`, which couldn't leave a variant out.
- 2026-12-02: A display was a plain name, and applied to every variant.
- 2026-11-26: A `WasmInstrument` display failed the load with `displays-wasm`, and the picker showed its row as "Can't sync" and wouldn't tick it.
