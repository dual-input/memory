---
title: How does the variant filter work?
about: [profile-extension, profiles/variants]
date: 2026-12-05
code: [tools/profile-builder/src/serve/sim.rs, src/apps/profile-extension/src/variant-filter.ts, src/apps/profile-extension/src/variant-filter.test.ts, src/apps/profile-extension/src/extension.ts, tools/profile-builder/src/serve/tests/sim.rs]
---

It folds and dims the entries that don't load in the variants an author picks, so a profile with many shows only those being worked on. A variant is a name a profile gives some versions of its aircraft, and an entry's `variants` list says which ones it loads in ([which variants does an aircraft carry?](which-variants-does-an-aircraft-carry.md)). The user asked for it on 2026-11-26, to see only the entries of the variants being worked on, in a profile with many. The docs show authors how to use it, in [Filtering entries by variant](https://docs.dualinput.app/profile-authors/variants#filtering-entries-by-variant).

## The lens and the picker

In a profile under `profiles/aircraft/` with more than one variant, a code lens, the clickable line VS Code draws above a line, sits above `variants:` and says what the file shows: "Showing all entries", or "Showing entries for g1000, skis". It opens VS Code's own picker, "Filter entries by variant", with a box for each variant in the profile's order. Each variant the aircraft loaded in the sim carries is marked "current aircraft", since it's usually the one an author tests. Picking every variant, or none, shows every entry.

## What it folds and dims

Each entry, and each import or display written as a key, as `- gns-430:` with its `variants:` below it, goes one of three ways:

- **It folds to its key line and dims** when its `variants` names none of the picked variants.
- **It dims without folding** when its `variants` leaves a picked variant out with `-<id>`, so the author sees what that variant leaves out.
- **It stays as it is** when it has no `variants`, which makes it every variant's, or when its list only leaves out variants that aren't picked.

VS Code can't hide a line, so folding is the nearest. The dimming runs from an entry's key to its own last line, so the comments above the next entry, a heading among them, stay as they are.

The filter reads each list as written. An aircraft can carry several variants at once, such as a preset's own and its folder's, but the filter doesn't add the ones an aircraft carries with a picked one. So with only `ifd_passengers` picked, an entry with `variants: basic` folds, though it loads in the IFD's preset through its folder's `basic`. Picking `ifd_passengers` and `basic` together shows everything that loads in that preset.

## While the author types

These rules come from two faults the user found on 2026-12-01, writing the C172's profile with its variants filtered, and the user agreed to each:

- **No fold on an entry whose `variants` names a variant missing from `variants:`.** Text being typed into the list reads as such a variant until it's done, as `g1000 @tes`. Folded, it would take the cursor with it. And a list left misspelled is an error the checker reports, which a fold would hide.
- **A new fold waits until every selection has left the entry**, a cursor's among them, and the entry dims meanwhile. VS Code moves the cursor out of a region it folds, so editing an entry's `variants` to one the filter hides would move the cursor and the view. A selection counts as in the entry anywhere from its key to the blank and comment lines after it, up to the next entry, so a line just typed below the entry's last holds it too.
- **Each profile's filter outlasts a reload.** The extension saves each profile's picked variants in VS Code's workspace state, by the profile's URI, and hands each saved filter to every new server. So the filter stays through a Reload Window, an update of the extension, and a restart of VS Code. Picking every variant or none removes the saved filter.

An entry the author opened by hand stays open until the filter changes. A filter forgets a variant the profile no longer names, and shows every entry once it names none, or all, of those left.

## Who does what

`dualinput-profile-builder serve`, the profile extension's language server, works out the lens, and which entries fold and which dim, from each file's text, and sends them as the filter or the text changes. A file being typed in waits for the pause in typing, 300ms. The extension holds the picker, the folding and dimming, the holds while a selection is in an entry, and the saved filters.

## Known limits

The user accepted these on 2026-12-02:

- Each new server folds every entry the filter hides, those the author had opened by hand included.
- A saved filter stays in the workspace state, unused, after its profile is renamed or deleted.
- A held entry whose `variants` the author sets back to a shown variant, then leaves within the server's 300ms pause, folds on the folds from before the edit, and unfolds once the next ones come. Closing it would take the server sending folds after every pause in a filtered file, changed or not.
- VS Code reports no editor for an input box such as Source Control's message or a chat input, so folds that come while the focus is in one land there, and the entries stay dimmed but open until the filter changes. VS Code's API can't aim a fold at an editor.

Two more come from VS Code and the format:

- An editor folds only while it's the active one, so a filtered file folds as its editor becomes active.
- A module's entries aren't in the profile's file, so the filter doesn't reach them.

The server's half and the extension's rules for holding and saving have tests, but the folding itself and the workspace state are VS Code's. As of 2026-12-01, we hadn't watched either in VS Code.

## History

- 2026-12-05: The picker marked only the one variant that covered the loaded aircraft as the current aircraft's. From then on an aircraft carries every variant that covers it, so it marks each.
- 2026-12-04: An entry's list was `only`, which couldn't leave a variant out, so nothing dimmed without folding.
- 2026-12-02: Only entries folded. An import or a display written as a key, new that day, folds and dims as an entry does.
- 2026-12-01: The code review of the hold found four ways it let go too soon or folded the wrong lines, and each fix is a rule above. The C172's entries end on their `variants`, so Enter after it put the cursor below the entry's last line, and the entry folded, which is why a selection counts as in the entry through the lines after it. A held entry whose key line an edit deleted kept its line number and folded whatever region held it, so an edit that adds or takes away lines from the key line on drops the hold. A selection run out of a held entry with Shift+Down came to cover every line the fold hid, since VS Code moves a selection's end that a fold hides to the end of the key line, so the hold tests every line each selection runs over. And a fold asked for one editor ran in another once the author had switched, so a fold for an editor that's no longer active waits until it's active again.
- 2026-12-01: Typing into an entry's list folded the entry once typing paused, taking the cursor and the view with it, and the server held the filter only while it ran, so each reload lost it.
