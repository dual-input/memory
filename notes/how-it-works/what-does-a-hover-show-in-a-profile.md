---
title: What does a hover show in a profile?
about: [profile-extension]
date: 2026-12-16
code: [src/engines/profile-language/src/hover.rs, src/engines/profile-language/src/navigate.rs, src/engines/profile-engine/src/program.rs, src/engines/profile-engine/src/levels.rs, tools/profile-builder/src/serve/requests.rs]
---

What the thing under the mouse is, where the profile's own text leaves it out. A profile is the YAML file that tells Dual Input what to sync in one aircraft, and in the profile extension, resting the mouse on a part of it shows a card. Outside a script the card comes from `hover.rs` in `profile-language`, and from `hover_import` in `navigate.rs` for imports, which reads the modules beside the file. Inside a script it's TypeScript's, through the [language server](../../parts/profile-extension/language-server.md).

## Where a hover shows what

| On | It shows |
| --- | --- |
| A field's key, as `tolerance:` | The field's one-line description, the same the completion list shows, and whether it's required |
| `variants` or `exclude` under an import written as a key | What it limits: the variant IDs the module applies to, with everything it brings, or the keys of the entries the profile leaves out, which it may define again as its own ([what does importing a module bring?](what-does-importing-a-module-bring.md)) |
| `state.<key>` in a script | TypeScript's type and the entry's `name:`, such as "Battery 1" |
| A variant ID, in `variants:` or as `-<id>` that leaves it out | The SimObjects folders or presets it covers, a `*` explained where a path holds one |
| A variant ID as a key of an entry's `location:` map | The same, and each more specific variant in the map whose point an aircraft that carries both takes instead: a preset's path beats a pattern's, and a pattern's a folder's ([which variants does an aircraft carry?](which-variants-does-an-aircraft-carry.md)) |
| A path under `aircraft:`'s `variants:` | What it covers: a folder and every preset in it, one preset, or each preset a pattern matches, where a `*` stands for any text within its part of the path and never a `/` |
| An import | The module's file and how many entries of each kind it holds, as "`profiles/modules/radio.yaml`, with 2 state entries and 1 event entry" |
| A key under an import's `exclude:` | The entry it names, its kind, and the module that declares it |
| `pace:`, under `aircraft:` or in a stepping write | What it spaces and how long it is at 60 frames a second, as "Spaces this write's steps **2 frames** apart, about 33ms at 60 fps" |
| A `tolerance:`'s number | How far apart two readings can be and count as the same, in the unit the entry's `read:` names, or in the read's own units where it names none ([how does a tolerance work?](how-does-a-tolerance-work.md)) |
| `instrument()` | That it reads a number or text from the gauge's JavaScript, and what it reads where its path meets null or undefined: its fallback, or an error, with the `.fallback()` that would read a value there |
| `O()`, on a YAML line or in a script | What it names, and what Dual Input's check of its path in the flight can't tell: a path that stops at a component above the button meant, or a component without the variable, either of which reads 0 and moves nothing |
| `wait()` in a script | That it sends the writes after it this long after those before it, and to avoid it where you can, since while it waits, every later cockpit change from the crew waits behind it ([how does a write function run?](how-does-a-write-function-run.md)) |

A pace's card gives its length in the unit it isn't written in, so `40ms` shows as 2.4 frames at 60 fps.

## Where the words come from

- **A field's card** reads the same table of fields the checker and completion read, in `src/engines/profile-engine/src/blocks.rs`, so its description is written once.
- **A key of `state`** gets its entry's `name:` from the program TypeScript reads. For each state entry, the profile engine writes the name as a doc comment on the key, in the files the language service holds (`state` in `program.rs`). So TypeScript shows the name on a hover, and as the completion's documentation for the item highlighted in the list.
- **`O()` and `wait()`** read the doc comments on their declarations at level 1 of the format, in `levels.rs`. A hover on an `O()` on a YAML line takes the words from there too, so a script's card and the YAML's say the same.

## What shows no card

A name call shows no card of its own, except `O()` and `instrument()` above, and inside a script TypeScript shows a call's declaration only on its letter, with nothing on its arguments. The user asked why there's none on 2026-11-27, after seeing a name call's arguments in one color. We proposed a card on each call naming what each of its arguments is, in the order a write sends a `K:` event's values. The user took only the colors, so a call's numbers and `value` now look as they do outside a call ([how does the extension color a profile?](how-does-the-extension-color-a-profile.md)).

A module or an excluded key the workspace doesn't hold shows no card, since its import shows the `module-missing` or `exclude-missing` error instead.

## History

- 2026-12-16: A hover on an import also gave the module's authors. `authors` left the format that day.
- 2026-12-05: A hover on a variant ID gave only what it covered. Paths could hold `*` from then on, and an aircraft carries every variant that covers it.
- 2026-12-04: `variants` was `only`, and no `-<id>` could leave a variant out.
- 2026-11-30: A hover on an import showed nothing.
