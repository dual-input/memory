---
name: Formatter
also: [format, Format Document, format on save, format on type, format --check, dprint, Enter, indentation, reflow, placing lines]
date: 2026-12-18
code: [src/engines/profile-language/src/format.rs, src/engines/profile-language/src/place.rs, src/engines/profile-language/src/comments.rs, src/engines/profile-language/src/script.rs, src/engines/profile-language/src/indent.rs, src/engines/profile-language/src/note_lists.rs, src/engines/profile-language/src/todos.rs, tools/profile-builder/src/format.rs]
---

The formatter rewrites a profile in the format's one layout each time it's saved, so nobody lays one out by hand. The same code puts the caret where the next line belongs as an author presses Enter, and refuses, in the profiles' CI, a file that isn't in the layout.

What the layout is, and why every profile has the same one, is [a note under Profiles](../../notes/decisions/why-does-every-profile-have-one-layout.md). These notes are about how the formatter gets a file there:

- [What does the formatter change?](../../notes/how-it-works/what-does-the-formatter-change.md), and when it runs, is the place to start.
- [How does the formatter place a line typed at the wrong indent?](../../notes/how-it-works/how-does-the-formatter-place-a-line-typed-at-the-wrong-indent.md)
- [Which comments and notes does the formatter reflow?](../../notes/how-it-works/which-comments-and-notes-does-the-formatter-reflow.md)
- [How does the formatter lay out a script?](../../notes/how-it-works/how-does-the-formatter-lay-out-a-script.md)
- [Where does Enter put the caret in a profile?](../../notes/how-it-works/where-does-enter-put-the-caret-in-a-profile.md)
- [What does the editor do with a TODO comment?](../../notes/how-it-works/what-does-the-editor-do-with-a-todo-comment.md)
