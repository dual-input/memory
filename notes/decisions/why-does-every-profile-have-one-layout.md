---
title: Why does every profile have one layout?
about: [profiles, profile-extension]
date: 2026-12-18
rests_on: []
code: [src/engines/profile-engine/src/blocks.rs, src/engines/profile-language/src/format.rs]
---

So that every profile reads the same way, and a change to one shows only what changed. A profile is the YAML file that tells Dual Input what to sync in one aircraft, and many authors edit the same files. A reviewer who knows where each part goes can read any of them, and a diff holds no reshuffled lines.

Nobody lays a profile out by hand. The profile extension's [formatter](../../parts/profile-extension/formatter.md) formats each profile and module as it's saved, and the CI of the profiles' repository, `dual-input/profiles`, fails a file in `aircraft/` or `modules/` that isn't in this layout. Bundles, the files pilots download, follow the same order. The profile authors' docs say this in "The layout", in `docs/profile-authors/whats-in-a-profile.mdx`.

## The order of the parts

The top-level keys come in this order:

1. `maker`, `name`, and `status`, a line each, together.
2. `notes`, what pilots should know before they fly together.
3. `aircraft`, the variants the profile covers.
4. `import`, the modules it uses.
5. `displays`, the screens whose presses sync.
6. `checklist`, what every pilot should do before starting.
7. `state`, an entry for each control.
8. `seats`, where each pilot's figure sits.

Each key from `notes` on holds a block and has a blank line before it.

- **`notes` near the top**, because it's what pilots read about the profile as a whole.
- **`checklist` before `state`**, because hundreds of entries would bury it.
- **`seats` last**, because an airliner's profile may hold hundreds of seats.

The order of entries is the author's, and the formatter never changes it. A bundle writes the state entries first and the event entries after them, each kind in the author's order.

An entry's fields have a fixed order:

| Kind | Fields, in order |
| --- | --- |
| State entry | `name`, `notes`, `read`, `tolerance`, `write`, `default`, `owner`, `variants`, `ignore`, `location`, `deadband` |
| Event entry | `name`, `notes`, `on`, `write`, `variants`, `ignore`, `location` |
| Checklist item | `name`, `value`, `description`, `variants` |
| Seat | `name`, `hip`, `knees`, `feet`, `eye`, `facing`, `take_radius`, `variants` |
| Import written as a key | `variants`, `exclude` |

The name comes first, then what pilots read about it, then how it's read and written. The order is the one in `src/engines/profile-engine/src/blocks.rs`, which the checker, the editor's completion, and the bundle all use, so a new field gets its place once.

## Maps and lists

**A map goes on lines of its own.** A map in brackets, `{…}`, fails the load anywhere, with `map-form`. YAML splits a bracketed map at its commas, so `write: {toggle: K('X', 2, 6)}` reads the event's values as keys, and the error that follows names a key far from the cause. The design's own example of a toggle used that form, and so did 32 of the Baron 58P profile's toggles. We found this in the audit of the format before its first level froze, on 2026-11-21. The error shows the map written out, and the editor offers to fix it.

**A list of numbers or variant IDs goes on one line in brackets**, as `range: [0, 359]` or `variants: [basic, -ifd]`. Every other list, of names, folders, imports, displays, or excluded keys, takes a line for each item, since those are long and read better down the page.

Each level indents 2 spaces. Lines have no trailing spaces, line ends are LF, and the file ends with one newline.

## Quotes

Outside a script, a value is written plain where YAML reads it as the same text, and in single quotes where it doesn't. So `name: 'Left mixture'` becomes `name: Left mixture`, while `name: 'Radio: COM1'` keeps its quotes, since a colon and a space would start a map. Double quotes there fail the load with `quotes`.

One kind of quote means one form to learn. Single quotes hold anything a profile writes: `''` stands for a quote inside one, and the escapes that only double quotes have, such as `\n`, are something no profile needs.

A name call on a YAML line, such as `read: A('X', 'Bool')`, is JavaScript, and takes the rule that scripts take: single quotes, or double quotes when the text holds more single quotes than double. So the C172's avionics line reads `A("LINE CONNECTION ON:'BUS_1_To_AVIONICS_BUS_1'_n", 'Bool')`. Until 2026-11-29, a name took single quotes alone, and the same line had `\'` in two places. The formatter, the quick fix, the error's example, and the bundle all write a name's quotes the same way.

The bundle is the one exception to single quotes, since its writer and reader are both ours: it uses double quotes where YAML needs quotes. `people.yaml`, which [the submission bot writes](../how-it-works/how-is-who-wrote-a-profile-counted.md) into the profiles' repository, keeps the layout of the bot's YAML library, and CI checks only `aircraft/` and `modules/`.

## Scripts

A script is a `|` block, indented 2 spaces more than its key. Any other form fails with `script-block`. YAML reads the line breaks of a folded block, `>`, or a plain or quoted script as spaces, so the file wouldn't show what runs. A script written on the `write:` line is moved into a block below it.

The JavaScript inside is laid out too, the way the 58P's scripts were first written: 2 spaces to a level, the quotes rule above, no semicolons, parentheses around every arrow function's parameters, as `(value) =>`, and lines that fit in 100 columns. Every `if`, `else`, `for`, and `while` body takes braces on lines of their own. A `return` or a `write()` at the end of an `if`'s line is easy to miss, and in a file that many people edit, a missed one breaks the profile.

A name call takes one space after each comma and none inside its brackets, as `K('COVER_SET', 0, value)`. A boolean is `true` or `false`, and a pace is `40ms` or `2 frames`.

## Headings and comments

The loader ignores comments, so headings in comments are what organize a long profile. One file holds what would otherwise be a folder of files.

- `# ═══ TITLE` starts a section, and `# ── Title` a subsection. Each sits at its entries' indent, and its rule runs on to column 100, so a section shows as a line across the file in any editor.
- The forms used by fsc-editor, our editor for FS Copilot's profiles, read as headings too: ones whose rule runs to column 78, and the ASCII forms, `# === TITLE ===`, `# --- Title ---`, `# == TITLE`, and `# -- Title`. They're rewritten in the form above.
- A heading has a blank line before it unless it opens its block, and entries have no blank line between them.
- A heading with no title, as `# ═══` or `# ──`, is a divider: a rule to column 100 that ends no section and isn't in VS Code's Outline view.
- A comment above an entry stays with the entry.
- A comment's paragraphs are reflowed to 100 columns, since one edited by hand comes out ragged. A line holding only `#` ends a paragraph. A heading, an entry set aside in a comment, a line laid out by hand such as a table, and a comment after a value keep their lines.

## Why a key can't be one of the format's own words

The formatter places each line by its key before it reads the file as YAML. One line at the wrong indent is the commonest slip in YAML, and until 2026-11-29 it stopped the file from parsing, so the formatter left the whole file as typed. Since then, a field's key goes under its entry wherever it was typed.

That only works if a key says what it is. An entry called `range`, right after a stepping write, would move into that write's map. So a key that the formatter would place somewhere else fails with `key-taken`, and the error says where it would go:

- An entry's key can't be a field of an entry, such as `name` or `write`, a key of a write's or a count's map, such as `toggle` or `range`, or a top-level key, such as `state`. It can be `entries`, which isn't one.
- A seat's or a checklist item's key can't be one of its own fields or a top-level key.
- A variant's ID can't be `variants`, `pace`, or a top-level key.

## What it was chosen over

**Leaving the layout to each author.** The format named no layout until 2026-11-21. By then the 58P's profile put `displays` and `seats` before `state`, while its bundle put them last, and its toggles were written two ways.

## History

- 2026-12-16: `authors`, a line of names, came after `status`, and there was no `notes`. It left the format, since nobody owns a profile.
- 2026-12-15: The top-level keys had no `checklist`.
- 2026-11-30: The entries' block was `entries:`, from 2026-11-28. Before that, state entries and event entries had blocks of their own, `state:` and `events:`.
- 2026-11-29: A name's text took single quotes alone, with `\'` for a quote inside it.
- 2026-11-22: `seats` came before `state`, and double quotes were allowed outside scripts.
