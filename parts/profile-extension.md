---
name: Profile extension
also: [VS Code extension, Dual Input Profiles, dualinput-profiles, the editor, profile editor, .vsix, completion, hovers, snippets, outline, variant filter, building on save]
date: 2026-12-18
code: [src/apps/profile-extension, src/engines/profile-language, src/features/authoring]
---

The profile extension, named Dual Input Profiles, is the VS Code extension people use to write profiles, the files that tell Dual Input what to sync in an aircraft. A profile says which of an aircraft's switches, knobs, and displays to keep the same on every pilot's PC, and how.

A profile is a YAML file, and we call the people who write them profile authors. While an author types, the extension completes and checks the profile, and it formats it at each save. With the aircraft loaded and a Dual Input session running, it also works with the sim: it shows live values beside the profile's lines, runs a single entry to see what it does, and records what the author does in the cockpit to play it back as if another pilot had done it. Saving the file reloads the profile for everyone in the session within seconds.

It also gets authors the existing profiles and [sends their changes to us](profiles/submitting.md), so they never need git. A submission is reviewed on our Discord server, and once it's approved, it's published for every pilot.

The part VS Code runs is in `src/apps/profile-extension`. Nearly everything else is in its [language server](profile-extension/language-server.md), the profile builder run as `dualinput-profile-builder serve`, and in `src/engines/profile-language`, the editor's features over the profile engine. What needs the sim goes through `src/features/authoring` in the core, Dual Input's main program. [How is the profile extension built?](../notes/how-it-works/how-is-the-profile-extension-built.md) says where each part lives.

What a profile holds, and why its format is the way it is, is under [Profiles](profiles.md). The docs teach authors to use the extension, from [Install the tools](https://docs.dualinput.app/profile-authors/install-the-tools) on, and these notes say why it works that way and what happens underneath.

## While an author types

- [How does VS Code know a file is a profile?](../notes/how-it-works/how-does-vs-code-know-a-file-is-a-profile.md)
- [What does completion offer in a profile?](../notes/how-it-works/what-does-completion-offer-in-a-profile.md)
- [What does a hover show in a profile?](../notes/how-it-works/what-does-a-hover-show-in-a-profile.md)
- [Which snippets does the extension offer?](../notes/how-it-works/which-snippets-does-the-extension-offer.md)
- [When does the editor check a profile?](../notes/how-it-works/when-does-the-editor-check-a-profile.md)
- [What do Go to Definition, Find All References, and Rename reach?](../notes/how-it-works/what-do-go-to-definition-find-all-references-and-rename-reach.md)
- [What does the outline show?](../notes/how-it-works/what-does-the-outline-show.md)
- [How does the variant filter work?](../notes/how-it-works/how-does-the-variant-filter-work.md)
- [What happens when an author saves a profile?](../notes/how-it-works/what-happens-when-an-author-saves-a-profile.md)

## With the aircraft in the sim

- [How does the profile extension reach the sim?](../notes/how-it-works/how-does-the-extension-reach-the-sim.md)
- [How does the Dual Input panel work?](../notes/how-it-works/how-does-the-dual-input-panel-work.md)
- [How does the extension show live values?](../notes/how-it-works/how-does-the-extension-show-live-values.md)
- [How does Run try one entry in the sim?](../notes/how-it-works/how-does-run-try-one-entry-in-the-sim.md)
- [How does the display picker work?](../notes/how-it-works/how-does-the-display-picker-work.md)
- [How does the instrument inspector work?](../notes/how-it-works/how-does-the-instrument-inspector-work.md)
- [How does the extension add an aircraft to a profile?](../notes/how-it-works/how-does-the-extension-add-an-aircraft-to-a-profile.md)
- [How does Dual Input check an `O()` path while a profile is written?](../notes/how-it-works/how-does-authoring-check-o-paths.md)

## Getting and submitting profiles

- [How does an author get the profiles?](../notes/how-it-works/how-does-an-author-get-the-profiles.md)
- [How does the panel show an author's changes?](../notes/how-it-works/how-does-the-panel-show-an-authors-changes.md)
- [Submitting](profiles/submitting.md), under Profiles, has the rest: what happens to a change once it's sent.

## Inside the profile extension

- [Language server](profile-extension/language-server.md): the program behind the extension, which does nearly all of its work.
- [Highlighting](profile-extension/highlighting.md): the colors a profile shows in.
- [Formatter](profile-extension/formatter.md): the layout each save writes, and where Enter puts the caret.
- [Test notes](profile-extension/test-notes.md): comments that say what to try on a test flight, and the Testing panel that lists them.
- [Recorder](profile-extension/recorder.md): records what an author does in the cockpit, and plays it back as another pilot's changes.
- [Sync log](profile-extension/sync-log.md): a live list of what Dual Input decided about each change.
- [MCP server](profile-extension/mcp-server.md): gives an author's AI tool what the author has in VS Code.

## Why it's this way

- [Why does v1 ship a VS Code extension for writing profiles?](../notes/decisions/why-does-v1-ship-a-vs-code-extension-for-writing-profiles.md)
- [Why doesn't the extension write entries from a click?](../notes/decisions/why-doesnt-the-extension-write-entries-from-a-click.md)
- [Why do all cockpit panels stay connected while authoring?](../notes/decisions/why-do-all-cockpit-panels-stay-connected-while-authoring.md)
- [What can a Zed extension do?](../notes/findings/what-can-a-zed-extension-do.md), from when we weighed a client for that editor. It was dropped with [an authoring app of our own](../notes/items/an-authoring-app-of-our-own.md), whose place the extension took.

## Its releases

- [How is the profile extension released?](../notes/how-it-works/how-is-the-profile-extension-released.md)
- [Why do we pack the profile extension ourselves?](../notes/decisions/why-do-we-pack-the-profile-extension-ourselves.md)
- [Which release does the extension check and build with?](../notes/how-it-works/which-release-does-the-extension-check-and-build-with.md)
