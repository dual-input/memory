---
title: Where does Enter put the caret in a profile?
about: [profile-extension/formatter]
date: 2026-12-16
code: [src/engines/profile-language/src/indent.rs, src/engines/profile-language/src/note_lists.rs, tools/profile-builder/src/serve/requests.rs]
---

Where the formatter would put the next line, from the same rules (user, 2026-11-22), so an author rarely presses Tab or Shift+Tab. The language server does it through LSP's formatting as you type, which runs on Enter and on `}`. VS Code asks for it only with `editor.formatOnType` on, so the extension turns that on for the profile language, with a tab size of 2 and spaces in place of tabs.

## The rules

- **After a key that opens a block**, such as an entry's key, `state:`, or a field that opens a map or a script (`write:` or `write: |` alone on its line), the next line goes 2 deeper.
- **After an entry's field with its value on its line**, Enter stays under the entry's fields until the entry has its `name`, its `read` or `on`, and its `write`, with no field of its own below. Then it goes to the entries' indent, where the next line is most often the next entry's key. So typing `name`, `read`, `write`, and the next key takes no Tab or Shift+Tab.
- **Inside a write's or a count's map**, Enter stays under the map's keys until the map has the keys it needs, then goes where it would after the field that holds the map:
  - a toggle needs `toggle`;
  - a stepping write needs `inc`, `dec`, and `wrap`, and `range` after `wrap: true`;
  - a counted entry's write needs `inc` and `dec` alone, since its count gives the wrap and the range;
  - a count needs `wrap` and `range`.
- **After an import or a display written as a key**, as `- gns-430:`, Enter goes 2 past the key, to its fields. It stays there until the item has every field it takes, which for an import is `variants` and `exclude`, then goes back to the list's indent, where the next module completes.
- **After a comment**, and after a bare `@test` line, the next line keeps its indent.
- **Inside a script**, the next line keeps the indent of the line above, and goes 2 deeper after a line that ends in `{`, `(`, or `=>`. A `}` typed at a line's start moves it back 2, though never left of the script's own indentation.
- **In notes for pilots**, the next line keeps the indent of the line above. Enter after a list item starts the next one with its `- ` or its number, `9.` going on as `10.`. Enter on an item left empty takes its marker away and ends the list, as an author knows it from Discord's and GitHub's boxes.

## What Enter writes

Enter also writes what a format would on the line it ends, so the line reads as meant at once:

- a bare `@test …` gets its `#`, or its `//` in a script ([what is a test note?](what-is-a-test-note.md));
- a comment's opening `todo` gets its capitals, as `# TODO: …` ([what does the editor do with a TODO comment?](what-does-the-editor-do-with-a-todo-comment.md)).

## In the code

`indent_after` and `indent_closing` in `src/engines/profile-language/src/indent.rs` give the indents, and `list_enter` in `note_lists.rs` gives the notes' lists. `on_type` in `tools/profile-builder/src/serve/requests.rs` answers VS Code's request, writing a note's marker and a TODO's word first. Its trigger characters, Enter and `}`, are set in `serve.rs`. The tests are `enter_indents_as_the_formatter_writes_and_a_closing_brace_moves_back` and `enter_goes_to_the_next_entrys_key_once_an_entry_has_what_it_needs` in `src/engines/profile-language/tests/cases.rs`, the tests in `indent.rs` and `note_lists.rs`, and `enter_after_a_bare_test_note_writes_its_comments_marker` and `enter_after_a_todo_writes_its_word_in_capitals` in `tools/profile-builder/src/serve/tests.rs`.

## History

- 2026-12-16: In notes, Enter kept the line above's indent and started no list item.
- 2026-12-06: After an import's `variants`, Enter went back to the list's indent, since an import took no `exclude`.
- 2026-12-01: Enter left a `todo` as typed.
- 2026-11-30: Enter wrote no marker for a bare `@test` line, and after one that reads as a key, such as `@test holds: START`, it went where it goes after a field's value.
- 2026-11-29: After any field with its value, Enter stayed under the entry's fields, so the next entry's key took a Shift+Tab, and after `write:` alone it stayed at the field's indent.
