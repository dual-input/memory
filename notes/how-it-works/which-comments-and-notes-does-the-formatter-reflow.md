---
title: Which comments and notes does the formatter reflow?
about: [profile-extension/formatter]
date: 2026-12-16
code: [src/engines/profile-language/src/comments.rs, src/engines/profile-language/src/format.rs, src/engines/profile-language/src/place.rs, src/engines/profile-engine/src/notes.rs]
---

Every paragraph of prose, in a comment and in notes for pilots, fills its lines to column 100. Lines that look laid out by hand keep their breaks. Reflowing joins short lines and breaks long ones at a space. We do it because a comment edited by hand comes out ragged (user, 2026-11-22). The width is 100 because the Baron 58P's comments already wrapped near there: the longest of its 28 comment lines was 98 characters, and 17 were 90 to 99 (read in its profile, 2026-11-22). VS Code's ruler at column 100, which the extension turns on for profiles in a faint gray, shows where the lines end.

The reflow moves words between lines and never changes one. The one change the formatter makes to a comment's words is a TODO's ([what does the editor do with a TODO comment?](what-does-the-editor-do-with-a-todo-comment.md)).

## Comments

A formatter can't tell a line break an author meant from one they didn't, so it goes by what the lines look like:

- **A line holding only `#` ends a paragraph**, as a blank line does in Markdown.
- **A list item**, starting `- `, `* `, or `1. `, starts a line of its own. Its text reflows under its first word, so a line below it indented to that word continues the item.

These lines keep their breaks, neither joined nor broken:

- a heading or a divider, which the formatter writes in the layout's form, its rule running on to column 100;
- a line with more than one space after its `#` that doesn't continue a list item, as a diagram has;
- a line with two spaces in a row inside its text, as an aligned table has;
- a line that starts with an entry's key or a field and a colon, as `# read: L('X')`, which is an entry set aside rather than prose. A sentence such as `# A known limit: as` doesn't start with a key, so it reflows;
- a comment after a value, on the value's line;
- a test note, `# @test …`, since its line is what the Testing panel lists ([what is a test note?](what-is-a-test-note.md));
- a TODO, `# TODO …`, since the editor colors its word only at a comment's start.

The other way round, a wrapped line never opens with `todo` or `@test`. The next format would read it as a TODO or a test note and keep it apart from its paragraph, so the word before it goes down to the next line as well. A review of the TODO change found a second format rewriting what the first had written this way, and this rule came from it (2026-12-01).

## Notes for pilots

The `notes:` block, and an entry's `notes`, are text pilots read in the cockpit ([what does a profile tell pilots?](what-does-a-profile-tell-pilots.md)). The formatter writes them as follows:

- **The markup in its one spelling**: `**bold**`, `_underline_`, and `- ` before a list's items. An `*word*` or `__word__` typed out of habit becomes `_word_`, and a `* ` or `+ ` item becomes `- `.
- **A numbered list counted from its first number**, so `1.`, `1.` becomes `1.`, `2.`.
- **Lines filled to column 100**, as a comment's are. Pilots see a line break inside a paragraph as a space, so the fill changes nothing they read. Notes too long for their key's line move into a `|` block below it.
- **A text with a line the markup doesn't take, such as a table's row, keeps every line as typed.** Filling would join its rows. The formatter writes the markup only where pilots would read the result as they read the text, and otherwise leaves the whole text alone.

**Text typed below a `notes:` with no `|` gets the `|`** (user, 2026-12-16). Without it, YAML would join the lines, drop whatever follows a ` #` as a comment, and refuse a `**` at the text's start. The text stays as typed where a `|` would do harm:

- its first line is in quotes or opens a block, which YAML reads as the author meant;
- it's all comments;
- one of its lines is a key of the format's, which is most likely the next field at the wrong indent.

Text that starts on the key's own line gets no `|`, since a ` #` there is a comment, as after any value. Over several lines it keeps them, and the checker warns.

What an author sees of the markup is in the docs' [Formatting](https://docs.dualinput.app/profile-authors/notes#formatting).

## In the code

`reflow` in `src/engines/profile-language/src/comments.rs` writes a comment's lines, and `WIDTH` there is the 100 columns. The notes' markup is `written` in `src/engines/profile-engine/src/notes.rs`, which the engine gives the formatter as `notes_written`. The checker, the formatter, and the core all read notes through `blocks` there, so what an author's editor says of a text is what pilots see, and the `|` goes in during placing, in `place.rs`. The tests are `comments_reflow_by_paragraph_and_lines_laid_out_by_hand_keep_theirs` in `src/engines/profile-language/tests/cases.rs`, and the notes' tests in `format.rs`.

## History

- 2026-12-16: Notes for pilots were written as typed, and text typed below a `notes:` with no `|` kept none.
- 2026-12-01: A wrapped line could open with `todo` or `@test`, which the next format then kept apart from its paragraph.
- 2026-11-30: A TODO's line could be reflowed into the paragraph around it.
