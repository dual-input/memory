---
title: What is a test note?
about: [profile-extension/test-notes]
date: 2026-12-06
code: [src/engines/profile-language/src/test_notes.rs, src/engines/profile-engine/src/tree.rs, src/engines/profile-engine/src/check.rs, tools/profile-builder/src/serve/test_notes.rs, src/apps/profile-extension/src/tests-panel.ts, src/apps/profile-extension/tests/src/tests.tsx]
---

A test note is a comment in a profile that says what to try on a test flight, and the profile extension's Testing panel lists it for the author to check off. It's a comment whose text starts with the word `@test`: `# @test the key holds START`, on a line of its own or after a value, or `// @test …` in a write function, the JavaScript an entry can write with. The author flies with a crew member, checks each note off as it passes, and then deletes the notes that passed, leaving the rest for the next flight.

We made it because the user asked for a way to mark in a profile what to test, and to go through the marks in the flight (user, 2026-11-29). The docs show authors how to use it, in [A list of what to test](https://docs.dualinput.app/profile-authors/testing#a-list-of-what-to-test).

`@test` has to be a word of its own: `# @testing` and `# write to @test` are no notes. A note can say nothing after `@test`, and the panel shows it as `@test`.

## What a note is about

A note is about the entry or field it touches:

- the entry or field whose line it sits after, as `read: A('…') # @test both magnetos follow`;
- the field whose write function holds it, as a `// @test` inside `write: |`;
- the entry or field right below it, with nothing but comment lines between, so no blank line.

A field is named by its keys from the entry down, as `pilot_door.read` or `com.write.inc`. Anywhere else, as before a blank line, after an entry's last field, or outside `state:`, a note is about none, and the panel shows its line instead. The entry nearest such a note may have nothing to do with it, so it names none rather than guess (user, 2026-11-29).

Every line of a `notes:` block, the text an entry or a profile shows pilots, is part of that text, so a `# @test` line there is no note. The same goes for any other text block. Pilots would read it under the entry's checklist row, and the panel never lists it.

## Typing one

An author can type `@test` at a line's start and leave out the `#` or `//`. Enter at the end of the line writes it at once, and so does each format: `#` among the YAML's lines, and `//` in a write function's `|` block. The note's text stays as typed. A line can't stay that way, since YAML reserves `@`: saphyr, the YAML parser the profile engine uses, stops at it with "unexpected character" ([why does the profile engine parse YAML with saphyr?](../decisions/why-does-the-profile-engine-parse-yaml-with-saphyr.md)), and the submission bot reads a submitted file with the `yaml` package and refuses one that doesn't parse, as "the file isn't YAML" (`src/bot/src/profile-file.ts`). So the file holds `# @test …`, and the extension writes the marker (user, 2026-11-30).

`@test` after a value, as `name: Clock @test …`, is part of the value, and so is one on a line YAML reads as the value going on. Neither takes a marker. Nor does a line inside a `notes:` block.

A file that holds a note with no marker, as an AI agent writing the file directly can leave, fails its check and its build with an error that says to write the marker or format the file. At a YAML line, the `yaml` error says so in place of saphyr's words. In a script, the error is `test-note`, which the engine raises before TypeScript's check, so a build shows it in place of the six errors TypeScript gave on such a line ([what fails a profile's load?](what-fails-a-profiles-load.md)).

## In the editor

The formatter keeps a note's line as written, joined to no other line and broken at no width, since a note the formatter ran into the prose below would carry that prose into the panel ([which comments and notes does the formatter reflow?](which-comments-and-notes-does-the-formatter-reflow.md)).

The editor shows a note's `@test` and text in an orange of its own, `#e69250` in the dark palette and `#b54c1b` in the light, with `@test` bold and the `#` or `//` a comment's gray. The user found the first draft, Tailwind's orange-400 `#fb923c` with a bold `@test`, too loud, and the second, `#d29164` in regular weight, too muted, so the orange sits between them (user, 2026-11-29). The rest of the profile's colors are in [how does the extension color a profile?](how-does-the-extension-color-a-profile.md)

## The Testing panel

The Testing panel is a webview in VS Code's bottom panel, beside the Sync log, drawn in the extension's own style rather than VS Code's tree. It's named Testing since "Tests" reads as unit tests (user, 2026-11-29).

It shows the notes of one file: the profile or module last in the editor. A workspace's every profile, written by every author, would bury the one being flown. Opening any other kind of file leaves the panel where it was, so an author can look away mid-flight. It follows only a file on disk, so a profile in a diff's other side, as Source Control's copy, doesn't move it.

- **Its head** holds how many of the file's notes are checked, as "3 of 5 checked", with a bar that turns the success color at "All 5 checked". Beside it are Hide checked, Uncheck all, and Delete checked.
- **Delete checked** asks first, "Delete the checked tests from this file?", since it deletes from the file. It deletes the checked notes' comments as one edit in the editor: the whole line of a note on a line of its own, and the comment alone of one after a value. The file shows changed until it's saved, and one undo takes the edit back.
- **A note's row** checks it wherever it's pressed but on its place, or with Space or Enter. A checked note's words fade, so what's left stands out.
- **Its place**, at the row's end, opens the note's line. It's drawn in the profile's own colors: the entry as the Sync log draws a key, and the field as the editor draws a field's key, as `pilot_door.read`. A note about none shows its line, muted, as `line 24`, since a line number names nothing in the profile.
- **The tab's badge** counts the notes left to check.
- **Its empty states:** before any profile has been in the editor, "Open a profile". On a file with no notes, "Write a comment with `@test` anywhere in the file, and it shows here.", with a fainter example under it, `# @test this is an example test comment` (user, 2026-11-29). With every note checked and Hide checked on, "All 5 tests checked", with Show checked.

The language server, `dualinput-profile-builder serve`, finds the notes as it reads each file and as the file changes, and sends the extension every file's notes when they change. The panel only draws them.

An AI tool reads and checks the same notes, with the same checks, through the MCP server's tools, outside a session too ([profile extension](../../parts/profile-extension.md)). How the checks are kept so both see them is [how does the Testing panel remember which notes passed?](how-does-the-testing-panel-remember-which-notes-passed.md)

## Known limits

- The tab's badge shows only once the panel has been opened in the window, since VS Code gives a webview its badge only after drawing it (user, 2026-11-29).

## History

- 2026-12-06: The docs site's build parsed every profile in `profiles/aircraft/` with the `yaml` package and stopped on an error, so a note with no marker broke it. The profiles moved to a repository of their own that day, and the site lists the published index instead.
- 2026-12-02: The editor colored a `# @test` line in an entry's `notes:` block orange, as a note, though the panel didn't list it and pilots read it as part of the notes. An entry's `notes` had been its `description` until that day, whose block read the same way.
- 2026-11-30: A note had to be typed with its `#` or `//`, since a line starting with `@test` failed the YAML. The review of the change found a note typed less indented than the lines below it left a second note among them without its marker, so the formatter writes markers in passes until a pass finds none. It also found a file indented with tabs gave a script's note `#` and turned a note in a text block into a comment, so finding a file's comments reads each tab before a line's text as 2 spaces, as the formatter's placing does.
- 2026-11-29: A note was about the entry it sat in, or the entry below the comment it was part of, so one between entries or after an entry's last field named the entry nearest it. In the panel, a note's whole row was its checkbox, so pressing its place checked the note instead of opening its line.
- 2026-11-29: The panel's first review found a note with spaces after it started past its `#`. With 1 or 2 spaces Delete checked left the `#` behind, with more the note didn't list, and where its start fell inside a character of more than a byte, `serve` crashed on every keystroke. A note on a file's last line, with no line break after it, took the break before it too, which overlapped deleting a note on the line above, and the editor refused both.
