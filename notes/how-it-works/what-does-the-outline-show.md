---
title: What does the outline show?
about: [profile-extension]
date: 2026-12-15
code: [src/engines/profile-language/src/symbols.rs, src/engines/profile-language/src/outline.rs, src/engines/profile-language/src/lib.rs, tools/profile-builder/src/serve/requests.rs]
---

A profile's blocks, its sections and subsections, and its entries by the names pilots see, as a tree. The profile extension's language server gives VS Code each file's symbols and folding ranges, and VS Code draws from them:

- the Outline view;
- the breadcrumbs above the editor;
- sticky scroll, which pins the current section's heading at the top as an author scrolls its entries;
- Go to Symbol in the file (Ctrl+Shift+O).

The docs show authors how headings group a profile, in [The layout](https://docs.dualinput.app/profile-authors/whats-in-a-profile#the-layout).

## The tree

It holds four top-level blocks:

- **`aircraft`**, with each of its variants, the versions of the aircraft the profile covers, by its ID, with the folders or presets it names beside it.
- **`state`**, with its sections, each section with its subsections, and each of those with its entries. Entries above the block's first heading sit under the block itself.
- **`checklist`**, with each item by its `name:`, its key beside it.
- **`seats`**, with each seat by its `name:`, its key beside it.

Every other top-level key, such as `maker`, `name`, `status`, `import`, `displays`, or `notes`, stays out.

A section, `# ═══ TITLE`, holds the entries below it until the next section. A subsection, `# ── Title`, holds them until the next heading of either kind. A divider, a heading's rule with no title, as `# ═══` alone, holds nothing, ends no section, and isn't listed, though it looks like a section's rule.

An entry shows its `name:`, such as "Left mixture", with its key, `mixture_1`, beside it, so the outline reads as the cockpit does. An entry with no `name:` yet shows its key. A state entry, which keeps a value the same on every PC, takes VS Code's field icon, and an event entry, which passes on an event such as a press, takes its event icon.

## Folding

A heading folds down to the next heading at its level or above. Each block, entry, map, and `write: |` script folds by its indentation, from its key's line to its last.

## Why it reads the lines itself

The profile engine reads a profile into a tree, but that tree holds no comments, so it has no headings, and an editor asks about a file mid-edit, when it may not parse. So the profile language reads a file's lines as an outline of its own, by indentation, and reads any text at all. A line it can't read as a key or a list item still sits where its indentation puts it. So the outline leaves out only a key still missing its `:`, and the rest of the file keeps its tree while one line is half typed.

The same outline is what every other feature of the editor reads, from completion to the formatter and [test notes](what-is-a-test-note.md). The formatter checks what it writes against the engine's tree, so the outline can't change what a profile means.

## Known limits

- The outline counts spaces alone, so a file indented with tabs, which YAML refuses, shows its lines' nesting wrong in the Outline view until a format writes spaces. Where the profile language finds a file's comments and test notes, it reads each tab before a line's text as 2 spaces, as the formatter does.

## History

- 2026-12-15: The tree had no `checklist`, which the format gained that day.
- 2026-11-30: The block of entries was named `entries:`.
- 2026-11-28: State entries were in `state:` and event entries in `events:`, two blocks of the tree. That day they went into one block, `entries:`, each with its own icon ([why do state and event entries share one block?](../decisions/why-do-state-and-event-entries-share-one-block.md)).
