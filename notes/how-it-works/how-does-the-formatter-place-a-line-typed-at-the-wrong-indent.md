---
title: How does the formatter place a line typed at the wrong indent?
about: [profile-extension/formatter]
date: 2026-12-16
code: [src/engines/profile-language/src/place.rs, src/engines/profile-language/src/outline.rs]
---

It goes by the line's key. Before it reads the file as YAML, the formatter moves each line to the indent its key names, wherever the author typed it. So a field typed at the wrong indent goes under its entry, and a key in a write's map goes under that `write:`.

We do it this way because one line at the wrong indent is the commonest slip in YAML. Until 2026-11-29, that one line stopped the YAML parsing, so the formatter left the whole file as typed (user, 2026-11-29). What else the formatter does, and in what order, is in [what does the formatter change?](what-does-the-formatter-change.md)

## Where each key goes

A profile's format names every key each block takes, so each key has one place:

- **A top-level key**, such as `aircraft` or `seats`, goes to column 0 from wherever it was typed, and ends the block above it. So `seats:` typed where Enter left the caret after the last entry still starts its own block. `name` and `notes` are a profile's keys and an entry's fields too. Under an entry, a checklist item, or a seat, they go to column 0 only when typed there. Typed further in, `name` belongs to the item, and so does an entry's `notes`. A checklist item and a seat take no `notes`, so one typed under them stays where it was typed, for the checker to say what the item takes.
- **In `aircraft:`**, `variants` and `pace` go 2 spaces in. Any other key under `variants:` is a variant ID and goes 4 in.
- **In `state:`**, an entry's field goes under the entry above it, 4 in. A key of a write's or a count's map, such as `toggle`, `inc`, or `range`, goes under the `write:` or `read:` above it that holds the map, 6 in, as long as no other field comes between them. Any other key with nothing after its colon starts a new entry, 2 in.
- **In `checklist:` and `seats:`**, an item's field goes under the item above it, and any other key with nothing after its colon starts a new item or seat.
- **In `import:` and `displays:`**, a field of an item written as a key, such as `variants:` under `- gns-430:`, goes 2 past that key wherever it was typed past the dash. YAML would read a line at the key's own column as a second key of the item.

Placing is also where a `notes:` with its text on the lines below it gets its `|` ([which comments and notes does the formatter reflow?](which-comments-and-notes-does-the-formatter-reflow.md)).

## Lines that aren't keys

- **A line that isn't a key moves with the line that holds it.** That's the nearest line above it that's indented less, which is how YAML reads the lines as they were typed. So a script moves with its `write: |`, a list's items with their key, a value's lines with its key, and a `location:` map's variant IDs with `location:`.
- **A half-typed line stays beside the field above it.** A line that isn't a key, typed as far in as the key above it, moves with that key too. YAML refuses it there, and the error shows. Otherwise it would read as the last words of that field's value.
- **A comment moves with the line below it**, by as far as that line moved. A heading or a divider in `state:` goes to the entries' indent, unless the line below it starts the next block, which it then stays above.
- **A tab before a line's text counts as 2 spaces**, the language's `editor.tabSize`. YAML refuses a tab in a line's indentation, so counting it can only help the file parse. In a script's or a text's `|` block, a tab past the block's indentation is part of the block's text, which YAML keeps, so it stays.

## What it can't place

A line the formatter can't place keeps the indent it was typed at:

- **a key at column 0 that the format doesn't know, with every line under it.** That's what a block added by a newer release looks like to an older extension, so an older extension never takes a newer release's block apart;
- a key the format doesn't know with a value after its colon, as a misspelled field such as `raed: L('X')` has;
- a map's key with no map open above it;
- a field above the first entry or seat;
- a script's line indented less than the script's first;
- a variant ID typed no deeper than its `location:`.

Where one of these breaks the YAML, the file gets no edits, and its errors show.

**A misspelled field that holds a map starts an entry.** `writ:` with `toggle: K('X')` below it has nothing after its colon to say it's a field, so it becomes a new entry with `toggle:` under it. Once the spelling is fixed, the next format puts the entry back together. An older extension does the same to a map-holding field that a newer release adds. That's one more reason the extension updates as soon as a release is out ([which release does the extension check and build with?](which-release-does-the-extension-check-and-build-with.md)).

## Why a key can't be one of the format's own words

Placing works only if a key says what it is. So the checker refuses an entry, a seat, an item, or a variant keyed by a word the placer would put somewhere else. That's [why does every profile have one layout?](../decisions/why-does-every-profile-have-one-layout.md#why-a-key-cant-be-one-of-the-formats-own-words). The placer and that check read the same list of where each key goes, `profile_engine::taken`, so they change together.

## In the code

`place` in `src/engines/profile-language/src/place.rs` places the lines, reading each one's key with the outline's `head` in `outline.rs`. Its own tests take each rule above. In `src/engines/profile-language/tests/cases.rs`, `each_slip_in_the_c172s_profile_formats_back_to_its_layout` makes the slips an author makes in the C172's profile and formats each one back. `a_file_that_still_doesnt_parse_once_placed_gets_no_edits` and `the_formatter_places_a_keyed_items_field_and_leaves_a_comments_colon_alone` cover the rest.

## History

- 2026-12-16: A `notes:` with its text below it and no `|` was placed as any key with lines under it, and got no `|`.
- 2026-11-29: Nothing was placed. A line at the wrong indent stopped the file parsing as YAML, so the formatter left the whole file as typed.
