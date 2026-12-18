---
title: Why can an instrument() read take a fallback?
about: [profiles, sync/state-sync]
date: 2026-12-04
rests_on: []
code: [src/engines/profile-engine/src/names.rs, src/platform/sim-variables/panel/src/instrument-reads.ts, src/platform/sim-variables/src/panels.rs, src/engines/messages/src/sim_variables.rs]
---

So that a gauge's value that's sometimes missing, for a good reason, still gives its entry a reading, and the other cockpits can follow it. A profile, the file that tells Dual Input how to sync an aircraft, reads a value kept only in a gauge's JavaScript with `instrument()`, by a dotted path from the gauge's object. Ending the call in `.fallback(value)` makes it read `value` wherever its path leads to `null` or `undefined`, in place of an error.

## What went wrong

The IFD 550 is a navigation screen fitted to some Cessna 172s, and its [module](../../parts/profiles/modules.md), the file of its entries that profiles import, syncs the page tab the IFD shows with:

```yaml
read: instrument('wt-ifd_1', 'fsInstrument.viewService._activePageTab.value.tabInfo.title', 'string')
```

The IFD's FREQ and SVS pages have no tabs, and on them `_activePageTab.value` holds `undefined`, so the read failed with "nothing at tabInfo". We saw this on MSFS 2024 on 2026-12-04, while building the C172's profile. When one pilot left FREQ for FMS, the other pilot's IFD stayed on FREQ. Its entry had only an error there, no reading, and Dual Input [doesn't write a control it hasn't read](why-does-a-write-wait-for-the-first-reading.md). We found no other field of the IFD's that names the page on every page.

With `.fallback('')` at the end, the entry reads an empty text on FREQ and SVS, so it has a reading on every page.

## What it does

- **It reads the fallback wherever the path meets `null` or `undefined`**, at any step or at its end.
- **The value is of the read's own kind**: text in quotes on a read that ends in `'string'`, as `.fallback('')`, and a number on any other, as `.fallback(-1)`. A number has no empty value of its own, so the author picks one the field never holds. It's one value, written out, never `value` or an expression.
- **It goes only after `instrument()`**, and no other method goes after any call. Each of these fails the load with `name`.

The fallback passes through the same conversion a field's value does, so a write function compares it as it would any reading. [What can a profile name?](../how-it-works/what-can-a-profile-name.md) has the rest of `instrument()`, and the docs teach it in [Functions](https://docs.dualinput.app/profile-authors/functions). In the editor, a `.` after an `instrument()` completes `.fallback()` with a value of the read's kind, and a hover on the `instrument()` says what it reads where the path meets nothing.

## What stays an error

- **A field that doesn't exist**, with the call or without it. The panel reads each step as a field the object holds itself, and a step that names none is "no data property".
- **`null` or `undefined` on a path without the call.**
- **A reading of the other kind**, such as text where the entry reads a number.

So a typo, or a field an aircraft update renamed, still shows at the first load, and only a field that exists and holds nothing reads the fallback. A pilot gets a ["Couldn't sync"](../how-it-works/what-does-a-pilot-see-of-sync.md) card for a read that fails.

## Why the panel reads it, not the core

The values come from a small script, the panel module `instrument-reads`, that Dual Input runs in the cockpit's panels. It walks each path every 250ms and sends the core each reading that changed. The core sends each path's fallback to the module beside the path, and the module returns the fallback where it meets `null` or `undefined`, before it converts the value.

We passed over turning the error into the fallback in the core. By then a failed read is only a message, so the core would have had to tell "nothing at" from "no data property" by the error's words. The module knows which it met. The cost is that the message the core sends the module gained a field, so the sim package, which holds the module, changed along with the core.

## The name

We named it `fallback`, over `ifNothing`, `nothingAs`, `orEmpty`, and `or`.

## In the code

`build` in `src/engines/profile-engine/src/names.rs` reads `.fallback()` and checks its kind. `panels.rs` in `src/platform/sim-variables/src/` puts each path's fallback in the message to the panel, whose form is `InstrumentPath` in `src/engines/messages/src/sim_variables.rs`. `walk` in `src/platform/sim-variables/panel/src/instrument-reads.ts` returns it.

A profile with a fallback on a read of text and one on a read of a number, and the bundle the builder wrote from it with both calls kept as written, are in `experiments/areas/profiles/results/2026-12-04-fallback-on-0.2.0.txt`.

## History

- 2026-12-04: A path that met `null` or `undefined` always read an error.
