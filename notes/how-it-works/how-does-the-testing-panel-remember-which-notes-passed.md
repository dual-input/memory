---
title: How does the Testing panel remember which notes passed?
about: [profile-extension/test-notes]
date: 2026-12-06
code: [tools/profile-builder/src/serve/test_notes.rs, tools/profile-builder/src/main.rs, src/apps/profile-extension/src/tests-panel.ts]
---

In a file in the core's data folder, `%APPDATA%\DualInput\test-checks-2.json`, which every language server on the PC reads. Where VS Code's setting `dualInput.dataFolder` names a development core's data folder, the file is there instead. An MCP server's language server takes the data folder its MCP server was installed in, `mcp\<release>\`'s grandparent. The language server, `dualinput-profile-builder serve`, runs once for each VS Code window, and once more for each AI tool's MCP server. Each one looks at the file once a second for another's write, so a [test note](what-is-a-test-note.md) an AI checks shows checked in the Testing panel within a second, and one the author checks shows to the AI.

## Why a file there

A check kept in VS Code's own state would never reach the AI. Writing each check into the profile would put a flight's checks in git, and unchecking them for the next flight would edit every profile tested. So the user picked a file on the PC (user, 2026-11-29).

## How a check is kept

Each file's checks sit under its URI in lowercase, since Windows reads a path alike in any case and two clients can name one file in two. A check names its note by five things (`Check` in `serve/test_notes.rs`, and `TestKey` in the extension's `tests-panel.ts`, which change together):

- the note's text;
- the entry it's about;
- the field it's about;
- its order among the file's notes with those three the same, from 0;
- how many such notes there are.

A check isn't kept by the note's line, since an edit above a note would move its check onto another. Kept this way, two lines added above a note leave its check on it, and two notes with the same words check apart (user, 2026-12-05).

A check holds only while as many notes say the same about the same entry and field. Deleting one of two such notes, by hand or with Delete checked, moves the other into its order, so without the count the other would take the deleted note's check. It would then show passed though nobody tested it, which reads as done on a test flight. An author can fix an entry mid-flight and delete its passed note while there, so the user ruled that a check may show a tested note unchecked, and never an untested one checked (user, 2026-12-06). So deleting or adding one leaves the others unchecked until they're checked again, and an undo brings the count back, and their checks with it. Two notes on one entry and field are rare, but every note about none in a file is about the same entry and field, none, so two of them with the same words are such a pair.

A check stays in the file after its note goes. So undoing Delete checked brings its notes back checked, and a note written again in the same words, about the same entry and field, starts checked. A reworded note starts unchecked. Uncheck all takes every check of the file out.

When several notes say the same text, the MCP server's tool names the one to check by its line, and `serve` refuses text alone that names several ([profile extension](../../parts/profile-extension.md)).

## Two servers, one file

- **Each write is whole.** A `serve` writes the file through one of its own beside it, named for its process, as `test-checks-2.json.new.4120`, then renames that over the file (`write_whole` in `main.rs`, the same that writes a bundle into the [local folder](what-is-the-local-folder.md)). Two `serve`s writing at once never rename each other's half-written copy into place.
- **Each write starts from the file as it is,** read again first, so another's checks stay.
- **Each `serve` reads the file again after its own writes,** at its next look, so another's write between its write and that look isn't missed.

## Why the file is `test-checks-2.json`

An older release's `serve`, which a VS Code window keeps running until it reloads, reads `test-checks.json` and writes it whole, dropping any field it doesn't know. Had the keyed checks gone in that file, it would drop each one's entry, field, order, and count the next time it saved a check. It never opens the new file.

Until a `serve` writes `test-checks-2.json`, its checks start from `test-checks.json`'s, which it watches for changes meanwhile. Each old check, a note's text, counts for the one note in its file that says it. The first write matches each to that note's own check and drops one that several notes say, since nothing tells which of them was checked. One that no note says waits in the new file's `by_text` for a `serve` whose unsaved text holds the note, and goes with Uncheck all. Only a missing `test-checks-2.json` brings the old checks back: one that fails to read, as one another program holds open, counts as no checks.

## Known limits

- Adding or deleting a note with the same words, entry, and field as others unchecks them, so the author checks them again.
- Renaming an entry, or putting a blank line between a note and its entry, unchecks the note, since the entry is part of its check.
- Once a new `serve` has written `test-checks-2.json`, a check made in a VS Code window still running an older release's `serve` goes only into `test-checks.json`, so it shows only in such windows.
- Two `serve`s checking in the same instant can lose one of the two checks, since the file has no lock (user, 2026-11-29).

## History

- 2026-12-06: A check didn't hold the count of notes like it. A checked note deleted by hand passed its check to the next note with the same words, entry, and field, which took its order. The review of 2026-12-05 had fixed it only for Delete checked, which dropped such a check, and had the MCP server's tool tell the AI to uncheck a passed note before deleting it. The count replaced both.
- 2026-12-05: The checks were a set of note texts for each file, in `test-checks.json`, so two notes with the same words were one check, and checking one checked both. That day's review also found a `test-checks-2.json` that failed to read brought back the old file's checks, which the next write would have kept in place of the keyed ones, and a `serve` with no new file yet never looked at the old one again.
- 2026-11-29: The panel's first review found each write of the file kept only the checks of notes the writing `serve` held. VS Code's `serve` reads an open file's unsaved text and the MCP server's reads the disk, so a check of a note only one of them held went at the other's next write. That's why a check stays after its note goes. Two `serve`s also wrote through one file beside it of the same name, so two writes at once could rename half a file into place, which every `serve` then read as no checks.
