---
title: Does the Dual Input IDE build on Zed?
about: [profile-extension]
date: 2026-12-25
type: question
status: dropped
minor: true
---

There won't be a Dual Input IDE, so the question went with it (user, 2026-12-25). The IDE was to be [an authoring app of our own](an-authoring-app-of-our-own.md) for writing profiles, the files that tell Dual Input what to sync in an aircraft, and Zed is a code editor it might have been built on.

The question also covered a client for Zed beside the [profile extension](../../parts/profile-extension.md), which is for VS Code. None is planned. If someone wants one, this is what we know, from [what a Zed extension can do](../findings/what-can-a-zed-extension-do.md):

- **The client itself would be small.** The [language server](../../parts/profile-extension/language-server.md) already holds nearly everything: completion, hovers, checks, navigation, the outline, the formatter, and building on save. That's [why the extension is a thin client](../decisions/why-is-the-profile-extension-a-thin-client-of-a-language-server-in-rust.md), and Zed runs a language server as VS Code does.
- **Its highlighting would be a grammar of its own.** Zed highlights with Tree-sitter, so the extension's TextMate grammar doesn't carry over, and its colors would have to be drawn again in Tree-sitter's queries ([how does the extension color a profile?](../how-it-works/how-does-the-extension-color-a-profile.md)).
- **Authors would have to set the language up themselves.** A profile is known only by its folder, and a Zed extension can't match a file by a glob, so each author adds a `file_types` setting.
- **It would show less than VS Code does.** There's no Dual Input panel, Sync log, Testing panel, or status of a build, since Zed's docs give an extension nothing to draw them with, and none of the extension's own commands, such as Build now, since they describe no command of an extension's own either.

Nobody has looked at what Zed sends as a save's reason. The server builds only on a save the author made by hand, which it learns from `textDocument/willSave` ([what happens when an author saves a profile?](../how-it-works/what-happens-when-an-author-saves-a-profile.md)), so that would have to be checked before a save in Zed builds.

## History

- 2026-12-25: The question was open, for the user to decide once the IDE's design started. The IDE was dropped instead.
