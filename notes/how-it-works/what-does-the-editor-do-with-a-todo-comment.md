---
title: What does the editor do with a TODO comment?
about: [profile-extension/formatter, profile-extension/highlighting]
date: 2026-12-02
code: [src/engines/profile-language/src/todos.rs, src/engines/profile-language/src/comments.rs, src/engines/profile-language/src/test_notes.rs, src/apps/profile-extension/syntaxes/dualinput-profile.tmLanguage.json, src/apps/profile-extension/package.json]
---

It shows the word `TODO` in bold yellow, writes it in capitals as the author types it in any case, and keeps the comment on its own line. A TODO is a comment whose text starts with the word `TODO`, as `# TODO: find the variable`, on its own line or after a value, or `// TODO …` in a write function, the JavaScript an entry can write with.

## Its look

The word shows in bold yellow, `#e3dc6a` in the dark palette and `#746d00` in the light, and the rest of its line keeps a comment's gray (user, 2026-11-30). The user picked it from three looks drawn in the palette: the word in yellow, the word in red, and the whole line in red, as a test note's is all orange. The palette's gold, `#f0c45a` dark and `#8f6a00` light, marks Dual Input's own functions in a script, such as `write()`, so the TODO's yellow leans green of it, and the grammar's tests check that only a TODO's word takes it. The other looks are in [how does the extension color a profile?](how-does-the-extension-color-a-profile.md)

The grammar matches the word in capitals alone, followed by a space, a tab, a colon, or the line's end, so `# TODOS` stays a comment. That's why the formatter writes it so.

## How the formatter writes it

The formatter writes a comment's opening `todo`, in any case, followed by a space, a tab, a colon, or the line's end, as `TODO`. It adds a colon right after the word when a space or a tab follows it and the text after that starts with a letter, a digit, a quote, or a backtick (user, 2026-12-01). Text that starts with anything else may be a separator or a tag of the author's, so it stays as typed.

| Typed | Written |
| --- | --- |
| `# todo find the variable` | `# TODO: find the variable` |
| `# TODO find the variable` | `# TODO: find the variable` |
| `# todo: find the variable` | `# TODO: find the variable` |
| `# todo` | `# TODO` |
| `# todo - find` | `# TODO - find` |
| `// todo check the range` | `// TODO: check the range` |
| `# todos`, `# todolist`, `# the todo list` | As typed |

It's the one change the formatter makes to a comment's words ([what does the formatter change?](what-does-the-formatter-change.md)).

It writes the word in every comment the outline finds: a YAML comment on a line of its own or after a value, and a write function's `//` comment. A `notes:` block, or any other text block such as a checklist item's `description: |`, takes no comments, since each of its lines is text for pilots, so a `# todo` there stays as typed.

- **Enter** at the end of the line writes it at once, through the language server's formatting as you type, as it writes a test note's `#` ([where does Enter put the caret in a profile?](where-does-enter-put-the-caret-in-a-profile.md)).
- **A save, Format Document, and the MCP server's `format` tool** all write it, since `format()` writes it before it places lines. It writes it again at the end, so a `// todo` in a script on its `write:` line, which is YAML's text until the formatter moves the script into a `|` block, is written by the same format. Otherwise the next format would write it, and CI's `format --check` would refuse a file saved once.

A write function's `//` comment starts at the first `//` outside the line's strings and its `/* */` comments, which `script_comment` in `test_notes.rs` finds, so the formatter leaves `'a // todo'` as typed.

## It keeps its line

The formatter reflows a comment's paragraphs to 100 columns, but a TODO keeps its line, as a test note does, since the editor colors the word only at a comment's start, and a reflow would join the TODO to the line above it and the line below it to the TODO ([which comments and notes does the formatter reflow?](which-comments-and-notes-does-the-formatter-reflow.md)). The other way round, a paragraph's wrapped line never opens with `todo` or `@test`, since the next format would read it as a TODO or a test note and keep it apart from its paragraph, so the word before it goes down too.

## The extension lists TODOs nowhere

VS Code keeps no list of TODOs of its own, and the user said the highlight alone would do (user, 2026-11-30). A test note, which says what to try on a test flight, is listed in the Testing panel ([what is a test note?](what-is-a-test-note.md)).

## Known limits

We haven't seen any of these in a profile.

- `script_comment` counts `'`, `"`, and `` ` `` strings on one line at a time. So a `// todo` on a line inside a template literal that spans lines, or after a regular expression holding a quote, would be written `// TODO:` inside the string, which changes what the script does. The formatter's check that the file reads as the same profile reads the script after the word is written, so it can't catch it.
- A `# todo` line inside a quoted value broken across lines is written in capitals too, since the outline reads a line starting with `#` as a comment there.
- So is one in a block whose header the outline doesn't read, one with a tag or an anchor, as `description: !!str |`, or under a list's dash, as `- description: |`.

## In the code

`todos.rs` in `src/engines/profile-language` writes the word, `todo` in `comments.rs` keeps a TODO's line, and `todo` in the grammar colors it, so the three change together. `a_todo_in_any_case_is_written_as_the_editor_colors_it_wherever_a_comment_goes` in `src/engines/profile-language/tests/cases.rs` writes each typed form on the C172's profile, and `enter_after_a_todo_writes_its_word_in_capitals` in `tools/profile-builder/src/serve/tests.rs` presses Enter after one on a line of its own, after a value, and in a script. As of 2026-12-01, we hadn't watched it in VS Code.

## History

- 2026-12-02: The grammar read a `notes:` block's lines as YAML, so a `# TODO` line there showed a TODO's yellow, though the formatter and pilots read it as part of the notes.
- 2026-12-01: The formatter left a `todo` as typed, so one typed in lowercase looked like any other comment. A write function's `//` comment started at the first `//` at the line's start or after a space, so it could start inside a string.
- 2026-11-30: A TODO's word took a comment's gray, and the formatter could reflow a TODO into the paragraph around it.
