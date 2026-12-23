---
title: Which snippets does the extension offer?
about: [profile-extension]
date: 2026-12-16
code: [src/engines/profile-language/src/complete.rs, tools/profile-builder/src/serve/tests.rs]
---

Fourteen, each offered in the completion list only where it fits. A snippet is a piece of a profile written with blanks to fill in, such as a whole new entry. A profile is the YAML file that tells Dual Input what to sync in one aircraft, and a module a file of entries profiles import. The language server offers each snippet as a completion at its own place, such as a state entry inside `state:`, where a snippet file of VS Code's would offer every one everywhere (user, 2026-11-22). The docs start an author on the new profile snippet, at [Your first entry](https://docs.dualinput.app/profile-authors/your-first-entry).

The forms of a write, a toggle, a stepping write, and a write function, come on `write:` itself, after the names. An author who types the field and one who picks it from the list both end with the caret there, so an entry's list of fields holds `write` once, rather than `write` beside three snippets that each write it too (user, 2026-11-23). [What does completion offer in a profile?](what-does-completion-offer-in-a-profile.md) has the rest of that list.

Each snippet starts with the caret on its first blank, which is the entry's key where it has one, and Tab moves to the next. A blank that offers a choice, as `status`'s or `wrap`'s, shows its words. Each writes its fields in the layout's order, as the formatter would, so a counted entry's `default:` comes after its `write:` ([why does every profile have one layout?](../decisions/why-does-every-profile-have-one-layout.md)).

## The snippets

| Snippet | Where | What it writes |
| --- | --- | --- |
| New profile | An empty file in `aircraft/`, or one holding only comments | `maker`, `name`, `status`, and `aircraft:` with one variant, `id: folder`, each of which the checker requires of a profile, and `state:` with one state entry, since the checker refuses an empty `state:` |
| New module | An empty file in `modules/` | `maker` and `name`, which the checker requires of a module, and `state:` with one state entry |
| State entry | A key's place in `state:` | Its key, `name`, `read: L('')`, and `write: L('')`, where the name typed in the read's quotes goes into the write's as well |
| Read-only entry | The same | Its key, `name`, `read: L('')`, and `write: none` |
| Counted entry | The same | Its key, `name`, a counting `read:` with `inc: K('')`, `dec: K('')`, `wrap:`, and `range:`, a `write:` that steps with the same `inc` and `dec`, and `default:` ([how does a shadow value work?](how-does-a-shadow-value-work.md)) |
| Event entry | The same | Its key, `name`, `on: K('')`, and `write: K('')` with the same name ([how does an event entry sync?](how-does-an-event-entry-sync.md)) |
| Toggle | After a state entry's `write:` | `toggle: K('')` on the line below |
| Stepping write | The same | `inc: K('')`, `dec: K('')`, `wrap:`, and `range: [0, 359]` on the lines below. In a counted entry, `inc` and `dec` alone, since its write steps by the `wrap` and `range` its `read:` gives |
| Write function | After a `write:` of either kind of entry | A `\|` block holding `(value) => {`, `write(L(''), value)`, and `}` ([how does a write function run?](how-does-a-write-function-run.md)) |
| Section | A blank line in `state:`, or a line holding only `#` | `# ═══ TITLE`, at the entries' indent |
| Subsection | The same | `# ── Title`, at the entries' indent |
| Checklist item | A key's place in `checklist:` | Its key, `name`, and `value` |
| Seat | A key's place in `seats:` | Its key, `name`, `hip: [0, 0, 0]`, `knees: [0, 0]`, `feet: [0, 0]`, and `eye: [0, 0]`, zeros to tune |
| Variant | A key's place in `aircraft:`'s `variants:` | A short ID and its SimObjects folder, or a preset's path ([why does a variant name a folder or a preset?](../decisions/why-does-a-variant-name-a-folder-or-a-preset.md)) |

What each form of a write sends is in [what does each form of write send?](what-does-each-form-of-write-send.md). An event entry is offered only the write function among the forms, since its write takes no map.

The language server's tests write a new profile with its snippet in an empty file, fill each blank with its default, its first choice, or `X`, save it, and check that it builds with no error (`a_new_profile_written_by_its_snippet_with_its_blanks_filled_builds` in `tools/profile-builder/src/serve/tests.rs`).

The new profile's variant, `id: folder` with its blanks untouched, is one that [adding an aircraft from the sim](how-does-the-extension-add-an-aircraft-to-a-profile.md) replaces rather than adds beside, so an author who adds their first aircraft has no line of the snippet's to delete (user, 2026-11-26). `PLACEHOLDER` in `serve/variants.rs` must match it. Adding an aircraft is one of the extension's features in the sim, under the [profile extension](../../parts/profile-extension.md).

## History

- 2026-12-16: A new profile wrote `authors` between `status` and `aircraft`, and a new module wrote `authors` alone before its entry, with neither `maker` nor `name`. `authors` left the format that day.
- 2026-12-15: There was no checklist item snippet, since there was no `checklist:` block.
- 2026-11-30: The entry snippets were offered in `entries:`, the block's name from 2026-11-28.
- 2026-11-28: A state entry's snippet went in `state:` and an event entry's in `events:`, each following its name with `watch:`, and the read-only entry was a watch-only one.
