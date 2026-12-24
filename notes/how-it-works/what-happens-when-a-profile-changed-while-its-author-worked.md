---
title: What happens when a profile changed while its author worked?
about: [profiles/submitting, profile-extension/language-server]
date: 2026-12-08
code: [tools/profile-builder/src/serve/merge.rs, src/engines/profile-engine/src/conflict.rs, src/apps/profile-extension/src/profiles-folder/author.ts, src/apps/profile-extension/src/profiles-folder/changes.ts, src/apps/profile-extension/src/profiles-folder/state.ts, src/apps/profile-extension/src/profiles-folder/submit-words.ts]
---

The author can't submit until they bring the newer version's changes into their own copy, which one button does. A profile is the file that tells Dual Input what to sync in one aircraft, and anyone can change one, so someone else's change can go live while an author is still editing theirs. Without this step, their submission would undo that change.

The file's page in the Dual Input panel, in VS Code, says so in place of Submit:

> **A newer version is live**
>
> Mia's changes to this profile went live after you started editing. Bring them into your copy so you can submit your edits.

Its button is "Bring in Mia's changes". The names come from the [submission bot](../../parts/profiles/submission-bot.md). When the change came from outside the submissions, or the bot can't be reached, nobody is named and the button says "Bring in the changes".

## What "Bring in" does

It merges three versions of the file: the one the author started from, the live one, and theirs.

- **Lines only the live version changed** take the live version's.
- **Lines only the author changed** keep the author's.
- **Lines both changed** are a clash, and the author picks.

The result replaces the text in the editor as one edit, so one undo takes it back, and the file is saved. A notification says "Mia's changes are applied." or "Mia's changes are applied, with 2 clashes to resolve.", with a button that goes to the first.

It submits nothing. The author can look at the merged profile, and fly it, before they send it.

## Clashes

A clash stays in the file between markers, as git writes them, with both versions:

```
<<<<<<< Yours
    name: Main battery
=======
    name: Battery 1
>>>>>>> Live version (Mia's changes)
```

Above each are three buttons: **Keep yours**, **Keep the live version**, and **Keep both**, which puts the author's lines first. Each is one edit that one undo takes back. VS Code has buttons of its own for such markers, but they say "Current" and "Incoming", which doesn't tell an author whose version is whose.

Until every clash is resolved, the panel says "Resolve 2 clashes" in place of Submit, and the profile doesn't build. Its error is `conflict`, "Two versions of these lines: pick one", at each clash, instead of an error about broken YAML.

## When a submission is outdated

The same can happen after an author submitted, while their change waits for approval. Another submission can't cause it, since a file has only one at a time, so it takes a change the core team made in the repository itself, such as a new layout for every profile.

The submission's card on Discord then says "Outdated", and nobody can approve it. The author's panel says "This profile changed after you submitted. Bring the changes into your copy, then submit again." Bringing them in works as above, and Submit then sends a new version of the same submission. Nobody is pinged, so the author finds out from the card or the panel (user, 2026-12-07).

The bot can mark a submission outdated a little before the newer version is on the profiles' site, where the extension gets it. Until then, "Bring in the changes" only checks the site again.

## Known limits

**Changes right next to each other clash, even in two different entries.** The merge needs at least one unchanged line between two changes to keep them apart, as git's does. A profile has no blank line between entries, so a change to one entry's last line clashes with a change to the next entry's first line, or with a new entry added right below.

"Keep both" there leaves some lines twice, once as they were and once as changed: first all of the author's lines, then all of the live version's. The author deletes the old ones by hand.

## How it's built

- **The merge is in the [language server](../../parts/profile-extension/language-server.md),** the program behind the extension, which the extension asks with `dualInput/merge`. It uses diffy 0.5.2, a Rust library for three-way merges (`merge.rs`).
- **All three versions are formatted first.** Otherwise a change of layout, such as one the core team makes to every profile, would clash on every line it moved. A test holds this: merged as they were, two versions in different layouts clashed, and formatted first they didn't. A version that doesn't format, as while a line is half typed, is merged as it is.
- **The starting version is a copy** the extension keeps in the profiles folder ([how does an author get the profiles?](how-does-an-author-get-the-profiles.md#how-it-knows-what-the-author-changed)). For a new file whose path someone else's profile took meanwhile, it's empty.
- **After the merge, the live version is the file's new start,** so the bot takes a Submit. The extension also remembers the hash of the author's text from before the merge. If they undo it, the file reads as behind again, and Submit can't put the old text over the live version. That holds only while the file is exactly that text: once they edit it further, it counts as started from the live version, and [a Submit would undo the other person's change](../items/submit-can-undo-a-change-after-an-undone-bring-in.md).
- **Two places find clashes,** `clashes` in `conflict.rs` for the error and the buttons, and `clashesIn` in `changes.ts` for the panel. Change both together.

## History

- 2026-12-08: The extension was to ask in a dialog, "Load the changes", once the author pressed Submit. Trying the panel's design showed that a file's page can say it before they press anything.
