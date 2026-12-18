---
title: What does completion offer in a profile?
about: [profile-extension]
date: 2026-12-16
code: [src/engines/profile-language/src/complete.rs, src/engines/profile-language/src/calls.rs, tools/profile-builder/src/serve/requests.rs, src/engines/profile-engine/src/blocks.rs, src/engines/profile-engine/units.txt]
---

At each place in a profile, completion offers only what the format takes there. A profile is the YAML file that tells Dual Input what to sync in one aircraft, and the profile extension's completion is VS Code's suggestion list as an author types it. Every list comes from the profile engine's own tables of blocks and fields, each with the level of the format it came in at, so the editor offers exactly what the build takes (user, 2026-11-22). A field is added in one place, `src/engines/profile-engine/src/blocks.rs`, and the checker, the schemas, the hovers, and completion all read it there.

Outside a script the list comes from `complete.rs` in `profile-language`. Inside one, TypeScript gives it, through the [language server](../../parts/profile-extension/language-server.md). The docs show an author the list on their first file, at [Your first entry](https://docs.dualinput.app/profile-authors/your-first-entry).

## What it offers where

| Where | What it offers |
| --- | --- |
| A file's top level, or an entry | The keys and fields not there yet, in the layout's order, each with its one-line description. A field above the format's level isn't offered, and a module is offered only what a module takes, so no `status`, `notes`, `aircraft`, `seats`, `variants`, or `location`. A new entry with neither `read:` nor `on:` yet is offered both, since it could be either kind |
| `owner:`, `status:`, `wrap:` | Their words: `pilot_flying` and `shared`; `experimental`, `partial`, `complete`, and `flawless`; `true` and `false` |
| A state entry's `write:` | `none`, then the name calls, then the forms of a write: a toggle, a stepping write, and a write function ([which snippets does the extension offer?](which-snippets-does-the-extension-offer.md)). A `write:` that already holds a map or a block below it gets no form, since one would be a second |
| An event entry's `write:` | First the name its `on:` follows, since an event entry most often sends the event it's on, then the name calls, and only the write function among the forms. It takes no `none` and no map, since an event has no value of the cockpit's to compare or step from ([how does an event entry sync?](how-does-an-event-entry-sync.md)) |
| A field that takes a name | Only the kinds it takes, each with its quotes, and `A()` with the place for its unit, as `A('', '')`. `read:` offers `L`, `Z`, `O`, `A`, `B`, and `instrument`; `on:` offers `L`, `Z`, `O`, `B`, `K`, and `H`; `toggle:`, `inc:`, `dec:`, and `set:` only `B`, `K`, and `H`; a count's `count:` only `L`, `Z`, `O`, and `A`; `write:` and `ignore:` every kind but `instrument` ([what can a profile name?](what-can-a-profile-name.md)) |
| After an `instrument()` call and a `.` | `.fallback()`, the one method it takes, with the caret in its quotes for a read of text, or `-1` selected for a number |
| `inc:` in an empty write map | `inc:` with `dec:`, `wrap:`, and `range:` below it. In a counted entry, whose write steps by its count's `wrap` and `range`, `inc:` with `dec:` alone, and `wrap` and `range` aren't offered there ([how does a shadow value work?](how-does-a-shadow-value-work.md)) |
| `variants:` on an entry, a seat, a checklist item, an import, or a display | The profile's variant IDs, in the file's order. After a typed `-`, which leaves a variant out, the ID goes after it ([which variants does an aircraft carry?](which-variants-does-an-aircraft-carry.md)) |
| A key of an entry's `location:` map | Each variant ID the map doesn't hold yet, with `[0, 0, 0]` to fill in ([how does a profile place the figures?](how-does-a-profile-place-the-figures.md)) |
| `import:` | The modules the file doesn't import yet, by their paths from `profiles/modules/` without `.yaml`, as `gns-430` or `garmin/gns-430`: after `import: `, on the new line Enter makes under it, where the item comes with its dash, and after a dash with or without its space ([what does importing a module bring?](what-does-importing-a-module-bring.md)) |
| Under an import written as a key, as `- gns-430:` | `variants` and `exclude`. Accepting `exclude` writes `exclude:` with a dash on the line below |
| At a dash under `exclude:` | The key of each entry the import brings, with the entry's name beside it, the entries of the modules its module imports included, and keys the list already holds on other lines left out. In a bracketed list still being typed, a key the list holds still shows, since the outline reads a bracketed list only once it's closed |
| A variable's unit, inside the second quotes of `A()`, `L()`, `Z()`, or `O()` | The units in the SDK's list, which `src/engines/profile-engine/units.txt` holds. The dozen profiles use most come first: `Number`, `Bool`, `Percent`, `Position 16k`, `Pounds`, `Degrees`, `Hz`, `Enum`, `Millibars`, `Feet`, `Percent over 100`, and `Bco16`, then the rest by their spelling. Each is found by any of its names, so `ft` finds `Feet`, and each shows its group ([why does `A()` always take a unit?](../decisions/why-does-a-always-take-a-unit.md)) |
| A blank line in `state:`, whatever the caret's column, or a line holding only `#` or `# ` there | A section's heading, `# ═══ TITLE`, and a subsection's, `# ── Title`, written at the entries' indent, where the outline reads them ([what does the outline show?](what-does-the-outline-show.md)) |
| `pace:`, under `aircraft:` or in a stepping write | `1 frame`, `2 frames`, `3 frames`, `50ms`, and `100ms`, then `<n> frames` and `<n>ms`, which go in as `4 frames` and `200ms` with the number selected to type over. Each of the first five says how long it is at 60 frames a second ([what does each form of write send?](what-does-each-form-of-write-send.md)) |
| `notes` at a file's top level | `notes: \|`, with the caret on the line below, since a profile's notes run to paragraphs. An entry's `notes`, a sentence or two, goes on its line. Inside any `\|` block, the profile's notes, an entry's, or a description's, nothing is offered, since it's the author's own words ([what does a profile tell pilots?](what-does-a-profile-tell-pilots.md)) |
| Inside a script | TypeScript's completion and signature help: the keys of `state`, the name calls, `write()`, `wait()`, `expect()`, and a chain's methods. Each key of `state` comes documented by its entry's `name:`, which the engine writes as a doc comment on the key in the program TypeScript reads. Inside `.every('')` and `wait('')`, the paces above come beside TypeScript's own, and inside a unit's quotes TypeScript offers the same units as a profile's fields, since level 1's declarations type a unit from `units.txt` |

A script here is a write function, or an expression in a write line's name call, as `Math.round(value * 16)` in `write: K('KOHLSMAN_SET', Math.round(value * 16), 0)` ([what JavaScript does a write function get?](what-javascript-does-a-write-function-get.md)). Its details come one at a time, as [how does the language server run TypeScript?](how-does-the-language-server-run-typescript.md) explains.

With the aircraft loaded in a session, the list can also hold an item from the instrument inspector, which the [profile extension](../../parts/profile-extension.md)'s features in the sim cover.

## What it doesn't offer, and why

- **A heading among the top-level keys.** The formatter puts those keys in the layout's order, and a heading there would move to wherever the key below it went ([what does the formatter change?](what-does-the-formatter-change.md)).
- **A name's own text.** There's no database of the sim's names to offer them from, so inside a name call's quotes only a unit completes, and anywhere else in the call nothing does.
- **Words from the file.** The extension turns VS Code's word-based suggestions off for profiles, so the list holds only what the format takes.

## What makes the list open as you type

- **The trigger characters.** The server's answer to VS Code's `initialize` names `.`, `'`, and `"` (`serve.rs`). So a quote opens the unit list, and a `.` opens `.fallback()` after an `instrument()` and TypeScript's list after `state`. Signature help opens on `(` and `,`.
- **The list again after a field.** A field that takes a name, a word, a variant ID, or a module, or `import` and `exclude`, opens the list once more as it goes in, for its value.
- **Quick suggestions in strings.** VS Code counts a profile's plain values as strings and by default opens no list as a string is typed, so the extension turns quick suggestions on for strings and other text in profiles ([how does VS Code know a file is a profile?](how-does-vs-code-know-a-file-is-a-profile.md#the-settings-it-sets-for-profiles)).

## Where a bracketed list's item starts

In a bracketed list, as `ignore: [K('A'), K('B')]`, the item the caret is in starts after the bracket, or after the last comma outside a call's parentheses and quotes. A comma inside a call is the call's own, so in `ignore: [A('X', '` the item is `A('X', '`, and its unit completes (`item_start` in `complete.rs`).

## History

- 2026-12-16: `notes` at the top level went in on its line, as any field does, and an entry's `notes` block, a description's until 2026-12-02, was the only one of an author's own words.
- 2026-12-04: `variants` was `only`, which took no `-<id>`.
- 2026-11-30: On the new line Enter makes under `import:`, at the list's indent, completion took the line for a key and offered nothing. A dash with no space after it completed nothing, modules the file already imported were offered again, and an import named a module by its path from `profiles/`, as `modules/gns-430`. VS Code opened no list as an author typed a value, or a key with an inline completion provider such as Copilot on, until they pressed Ctrl+Space. The user found the first, and our review of everything the editor does with an import found the rest.
- 2026-11-29: In a bracketed list, an item started after the list's last comma, even one inside a call, so in `ignore: [A('X', '` the unit's quote opened the name calls, and picking one wrote `[A('X', L('')`. The `code-reviewer` agent found it in its review of the units change.
- 2026-11-29: No unit completed, since completing units waited, with the names themselves, for a database of the sim's names.
