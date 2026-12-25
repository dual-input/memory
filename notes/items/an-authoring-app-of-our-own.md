---
title: An authoring app of our own
about: [profile-extension]
date: 2026-12-25
type: feature
status: dropped
---

A desktop editor for writing profiles, the files that tell Dual Input what to sync in an aircraft. We called it the Dual Input IDE, and dropped it because the [profile extension](../../parts/profile-extension.md) for VS Code took its place (user, 2026-12-25).

The app was to find what an aircraft exposes when its author flips a switch, turn that into the profile, and try the result in the running sim. We'd have built it from the design of fsc-editor, our earlier editor for FS Copilot's profiles.

The extension began as a stand-in, since test flights needed a profile changed mid-session and the app was months away ([why does v1 ship a VS Code extension?](../decisions/why-does-v1-ship-a-vs-code-extension-for-writing-profiles.md)). It has since taken over the app's jobs:

- **Writing:** completion, checks, and formatting as an author types.
- **Trying it in the sim:** [live values](../how-it-works/how-does-the-extension-show-live-values.md) beside the names a profile reads, a button that runs one entry, and a [recorder](../../parts/profile-extension/recorder.md) that plays an author's own changes back as another pilot's.
- **Finding out why:** the [Sync log](../../parts/profile-extension/sync-log.md), which lists what Dual Input decided about each change.

Writing an entry from the flip of a switch isn't among them. We'd tried that in fsc-editor, and [it didn't hold up](../decisions/why-doesnt-the-extension-write-entries-from-a-click.md).

**What's still missing** is placing things in the sim for the figures, the simple people Dual Input draws where the other pilots are: each seat, and the point on each control where a figure's hand reaches. The [seat tool](../projects/seat-tool.md) is the project for the seats, inside the extension, and whether it places the controls' points too is [still to decide](decide-how-the-seat-tool-works.md).

An app of our own would be worth another look if authors needed something VS Code can't show. Whether it would have been built on the Zed editor was [a question of its own](does-the-dual-input-ide-build-on-zed.md).

## History

- 2026-12-25: It was to come soon after the first version, with the extension standing in for it. Dropped, since the extension took its place (user).
