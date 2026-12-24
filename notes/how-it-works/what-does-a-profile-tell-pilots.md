---
title: What does a profile tell pilots?
about: [profiles, efb-app]
date: 2026-12-16
code: [src/engines/profile-engine/src/notes.rs, src/engines/profile-engine/src/blocks.rs, src/engines/profile-engine/src/features/state_sync.rs, src/engines/profile-engine/src/check.rs, src/engines/messages/src/profiles.rs, src/engines/messages/src/state_sync.rs]
---

Which aircraft it's for and how well a crew can fly it, in `maker`, `name`, and `status`. What to know before flying together, in its `notes` and its entries' `notes`. And what to do before the flight starts, in its `checklist`. Pilots read all of it in the [EFB app](../../parts/efb-app.md), Dual Input's app on the tablet in the sim's cockpit:

```yaml
maker: Asobo
name: C172
status: partial

notes: |
  Set the tablet's **failure rate to 0** on every PC, since each sim rolls its own failures.

  What doesn't sync yet:
  - The tablet's own pages
  - The ADF's elapsed timer

aircraft:
  # ...

checklist:
  failures:
    name: Random failures
    value: Off
    description: Failures don't sync

state:
  gear_crank:
    name: Gear crank
    notes: Turn it _slowly_, or the other side misses a few turns
    # ...
```

The example is made up. What pilots read of the whole profile sits at the top of the file, and `checklist` goes between `displays` and `state`, so hundreds of entries don't bury it (`LAYOUT` in `blocks.rs`).

## `maker`, `name`, and `status`

Every profile needs all three (`TOP` in `blocks.rs`). `maker` is who makes the aircraft and `name` is its model, kept apart, as the EFB app's list of supported aircraft shows them. A profile's variants share its `name`.

`status` is how well a crew can fly with the profile, and the list tags the aircraft with it. It takes one of four words, from where a new profile starts to the best:

- `experimental`: not yet ready for a crew to fly, because the profile is still early, or because the aircraft is built in a way that works against a shared cockpit, as a custom flight model can.
- `partial`: a working profile, though incomplete. A crew can fly with it.
- `complete`: everything the aircraft allows syncs, and what's left is the aircraft's limits or minor issues.
- `flawless`: everything a crew uses syncs, with no known issue.

We chose a measure of how well a shared cockpit works in the aircraft, not how far along the profile is, since a profile is usually as complete as its aircraft lets it be. `complete` measures against what the aircraft allows, so a finished profile for a limited aircraft doesn't sit in `partial` beside unfinished ones. A pilot reads `partial` as flyable, so a profile too early to fly is `experimental`, and a new profile's snippet offers that first. Authors' standards differ, so `complete` is a claim most of them can make honestly, and `flawless`, which admits no known issue, is for a pilot who wants a crew's best experience. The author sets the status, and whether `flawless` should take more than their word is left for a later design. The key isn't called `rating`, so that word stays free for a rating pilots may give profiles later.

A [module](../../parts/profiles/modules.md), a file of entries several profiles import, takes `maker` and `name` too, for what it syncs, which title its post on Dual Input's Discord server, as "GNS 530 · Asobo". A module of the sim's own systems, such as fuel, has `maker: none`. A module holds no `status`.

## A profile's `notes`

What pilots should know before they fly together, such as what doesn't sync yet. The Session tab shows them before a session, on a handwritten slip: manila paper taped on a little off square, in a handwriting face. The slip holds the profile's own text, then the notes of each entry the loaded aircraft has, then the signatures of those who wrote part of the profile, up to 20, with any others counted below them.

- Only that page shows them, since a pilot reads them about once. Nothing shows them during a session, and the slip fades as one starts.
- The notes look foreign to Dual Input on purpose, so a pilot knows before reading that they're the authors' words, not ours.
- An author with their editor connected sees their own build's notes, updated within about a second of each save. So VS Code shows no preview of the slip: it would be a second copy, which could drift from the real one (user, 2026-12-16).
- A profile with no notes for the aircraft shows no slip, and so no signatures.

Only a profile has a `notes` block. A module's entries' notes show with the profile's.

## An entry's `notes`

Any entry, a state entry or an event entry, can have `notes` about its control. On the slip they sit beside the entry's `name`, as a row under the profile's own text, a module's entries among them. The Preflight Checklist doesn't show them, even for an entry it lists, since the slip shows every entry's.

## The markup

Notes take a little Markdown, which authors know from Discord and GitHub (`blocks` in `notes.rs`):

| Written | Shown |
| --- | --- |
| A blank line | A new paragraph |
| `- item` | A list with dashes |
| `1. item` | A numbered list, counted from its first number |
| `**bold**` | Bold |
| `_underline_` | Underlined |

- **Underline, not italic.** The slip's handwriting has no italic, so where Markdown has italic, notes underline. Each underline is drawn as a pen stroke.
- **A line break inside a paragraph or an item reads as a space**, so an author breaks lines where the file reads best. Among a paragraph's lines, only `1.` starts a numbered list, so a sentence broken before its `2.` stays whole.
- **Habits read too.** `*word*` and `__word__` underline, and `* ` and `+ ` start a list item, and the formatter rewrites each in the form above.
- **An underscore inside a word underlines nothing**, so `fuel_pump_1` stays a name.

The checker, the formatter, and the core all read notes through `blocks`, so what an author's editor says of a text is what pilots see.

What the markup doesn't take fails nothing. It gets a warning, `notes-markup`, and pilots see it as it's typed: a heading, a link or a picture, a table, code, a quote, a dividing line, a `**` with nothing to pair with, and a list inside a list, whose items show level with the ones above. A heading's warning suggests a bold line instead. Notes over several lines with no `|` get the same warning, since YAML joins their lines and runs paragraphs and list items together. A YAML list under `notes:` fails the load with `type` (`notes` in `check.rs`).

## `checklist`

What every pilot should do before they start flying, for the best experience of the aircraft, such as a display's page to open or a setting to turn off. Each item is a row of the EFB app's Preflight Checklist, which every crew member sees under the session card until the flight starts. Ready doesn't wait on its boxes. [Preflight checklist](https://docs.dualinput.app/profile-authors/preflight-checklist) is the docs' page on it.

| Field | Required | What it says |
| --- | --- | --- |
| `name` | Yes | What the item is about, at the start of its row |
| `value` | Yes | What it should be, at the end of its row, as text |
| `description` | No | How to do it, or why, shown under the name |
| `variants` | No | The variants it applies to |

- **`value` is text, shown as written.** A number or a boolean goes in quotes, as `'29.90'`, since YAML would read a plain one as 29.9. One without quotes fails with `type`.
- **An item's key** takes an entry's form, lowercase snake_case, and is unique among the checklist items of the profile and its modules, though an entry may share it.
- **A module** can have a checklist too. Its items can't name `variants`, so they apply where its imports do.
- **The rows** are Dual Input's own first, one for each control counted into a shadow value, with the default it has to start at ([How does a shadow value work?](how-does-a-shadow-value-work.md)). The profile's items come next, then its modules'.

## Why a profile names no authors

Nobody owns a profile, so a profile and a module have no `authors` line, and a file that still has one fails with `unknown-block`. Whoever wrote a line of it is credited, counted from the profiles' history each time they're published, and signs the notes by the share they wrote. [Profiles credit everyone who wrote them](../changes/2026-12-16-profiles-credit-who-wrote-them.md) says how. Sized signatures thank everyone, and keep someone who fixed a typo from taking the place of the author who wrote nearly all of it.

## History

- 2026-12-16: A profile had no `notes` block, and nothing showed an entry's notes but the Preflight Checklist, which showed a counted control's under its name. A profile named its authors as free text in `authors`.
- 2026-12-15: A profile had no `checklist`, and the Preflight Checklist held only counted controls.
- 2026-12-02: An entry's notes were `description`, and only a state entry took them.
- 2026-11-25: `status` was `maturity`, `stable` or `experimental`, and nearly every profile that worked with rough edges would have claimed `stable`.
