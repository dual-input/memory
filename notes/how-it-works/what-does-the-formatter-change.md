---
title: What does the formatter change?
about: [profile-extension/formatter]
date: 2026-12-16
code: [src/engines/profile-language/src/format.rs, tools/profile-builder/src/format.rs]
---

Only a profile's layout: where each line sits, how its values, comments, and scripts are written, and in what order its keys and fields come. It never changes what the profile does, the order of its entries, or the words of a comment, but for a TODO's. The layout it writes, and why every profile has the same one, is [why does every profile have one layout?](../decisions/why-does-every-profile-have-one-layout.md). What an author sees of it is in the docs' [The layout](https://docs.dualinput.app/profile-authors/whats-in-a-profile#the-layout).

## When it runs

Everywhere, it's one function, `format` in `src/engines/profile-language/src/format.rs`:

- **Format Document** (Shift+Alt+F) in VS Code.
- **Each save, before the save's build.** The extension turns on VS Code's `editor.formatOnSave` for the profile language alone, so no other file in the repository is touched ([what happens when an author saves a profile?](what-happens-when-an-author-saves-a-profile.md)).
- **`dualinput-profile-builder format`**, on a file or a folder of `.yaml` files (`tools/profile-builder/src/format.rs`). With `--check` it writes nothing, lists each file out of layout, and fails. The CI of the profiles' repository, `dual-input/profiles`, runs it that way over `aircraft/` and `modules/`.
- **The MCP server's `format` tool**, which asks its own language server for the same formatting, so a file an AI tool writes ends in the same layout.

The extension also names itself the language's `editor.defaultFormatter`. With a second formatter such as Prettier offered for a profile and neither of them the default, VS Code formatted nothing on save (user, 2026-11-23).

In the editor, the language server sends one edit, over whole lines, from the first line that changed to the last, so an undo shows whole lines. The edit takes the document's own line ends.

## What it does, in order

1. **Writes the markers of bare test notes.** A line typed as `@test the key holds START` becomes `# @test …`, or `// @test …` in a write function's `|` block, since YAML refuses a line that starts with `@`. A test note is a comment saying what to try on a test flight ([what is a test note?](what-is-a-test-note.md)).
2. **Writes a TODO's word** in capitals, as `# TODO: find the variable`, which the editor colors ([what does the editor do with a TODO comment?](what-does-the-editor-do-with-a-todo-comment.md)).
3. **Places each line by its key**, so a field typed at the wrong indent goes under its entry ([how does the formatter place a line typed at the wrong indent?](how-does-the-formatter-place-a-line-typed-at-the-wrong-indent.md)).
4. **Reads the file as YAML**, through the profile engine's parser ([why does the profile engine parse YAML with saphyr?](../decisions/why-does-the-profile-engine-parse-yaml-with-saphyr.md)).
5. **Writes the layout:**
   - the top-level keys in their order, each with the comments above it, and a blank line before each block; an entry's, a seat's, a checklist item's, and a keyed import's fields in their table's order;
   - 2 spaces to a level, LF line ends, and one newline at the end;
   - a bracketed map, `{toggle: K('X')}`, written out on lines of its own;
   - a list of numbers or variant IDs on one line in brackets, as `variants: [basic, -ifd]`, and any other list a line to an item; an import or a display written as a key, `- gns-430:`, keeps that form, with its fields 2 past its key;
   - a value plain where YAML reads it as the same text, and in single quotes where it doesn't;
   - a name call, in a field that takes one, with one space after each comma and none inside its brackets, as `K('COVER_SET', 0, value)`, its text in the quotes a script's string takes, so a control's `name: B (aux)`, which only looks like a call, stays as typed;
   - `True`, `TRUE`, `False`, and `FALSE` as `true` and `false`, and a pace as the engine writes it, so `40 ms` becomes `40ms`;
   - each heading in the layout's form, its rule running on to column 100, and a heading with no title as a divider;
   - comments and notes for pilots, reflowed to 100 columns where that's safe ([which comments and notes does the formatter reflow?](which-comments-and-notes-does-the-formatter-reflow.md));
   - each script's JavaScript ([how does the formatter lay out a script?](how-does-the-formatter-lay-out-a-script.md)).
6. **Writes TODOs once more.** A script typed on its `write:` line is YAML's text until step 5 moves it into a `|` block, so only then does a `// todo` in it read as a comment.

## What it never changes

- **The order of entries.** It's the author's, and the bundle keeps it. The order of a list's items, and of the variants under `aircraft:`, stays as typed too.
- **The words of a comment**, but a TODO's opening word, which it writes in capitals with a colon after it. A reflow moves words between lines and never changes one.

## A file that doesn't parse

If the file still doesn't parse as YAML once its lines are placed, the formatter makes no edits at all, so the file stays as the author typed it and its errors show where they are ([when does the editor check a profile?](when-does-the-editor-check-a-profile.md)). A save still saves it. `format` prints each error and fails the file, and the MCP server's tool answers with the errors.

A script's line indented less than the script's first line is one such case. YAML ends the script there, and the formatter can't know where the author meant the line to go.

## How it makes sure only the layout changed

Once it has written the layout, the formatter reads its own text again and checks that the engine reads it as the same profile. If the two differ, it makes no edits, the language server logs that the formatter is at fault, and `format` fails the file. Only a mistake in the formatter can cause that, and the check keeps the mistake from reaching a profile.

The check compares against the placed text, not the text as typed. Moving a line under its entry changes what YAML reads, and moving it is the point of placing.

It compares the two readings with the layout's own changes allowed for:

- a map's keys in any order, but for the entries of `state`, whose order is the bundle's;
- each pace as the engine reads it, so `pace: 40 ms` matches `pace: 40ms`;
- a name call by its kind and its values: a string by its text, and any other value by the one line dprint lays it out on, so `K('X', Math.round(value*16))` matches `K('X', Math.round(value * 16))`;
- a script in the one form dprint gives it at any width, however its lines were broken;
- notes as pilots see them.

`True` takes no rule of its own, since the parser reads YAML's core schema, where `True` already is `true`.

The check can't catch a TODO's word written where it isn't a comment, since the word is written before the check reads the file. A `// todo` on a line inside a template literal that spans lines is one such case, which changes what the script does, and a `# todo` line inside a quoted value broken across lines is another. Those are the TODO note's known limits ([what does the editor do with a TODO comment?](what-does-the-editor-do-with-a-todo-comment.md)), and we haven't seen any of them in a profile.

## Twice changes nothing

Formatting a file the formatter wrote gives the same text back. Otherwise CI's `format --check` would refuse a file that had been saved once. The tests check this. `the_formatter_writes_every_rule_of_layout` and `each_slip_in_the_c172s_profile_formats_back_to_its_layout` in `src/engines/profile-language/tests/cases.rs` format their output again, and the 58P's and the C172's test profiles format to themselves. `check_passes_on_the_test_profiles` in `tools/profile-builder/src/format.rs` runs `--check` over `tools/test-profiles/`.

## History

- 2026-12-16: Notes for pilots were written as typed, and text typed below a `notes:` with no `|` kept none.
- 2026-12-01: A TODO's word stayed as typed, so the formatter changed no comment's words at all.
- 2026-11-30: A test note typed without its `#` stopped the file parsing, so the file got no edits.
- 2026-11-29: The formatter read the file as YAML as it was typed, so one line at the wrong indent left the whole file unformatted, and the same-profile check compared with the typed text. A name call's spacing, `True`, and a pace's spelling stayed as typed.
