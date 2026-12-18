---
title: Does the Dual Input IDE build on Zed?
about: [profile-extension]
date: 2026-11-22
type: question
status: later
minor: true
---

The question also decides whether the profile extension gets a client for Zed, the code editor, beside the one for VS Code. The Dual Input IDE is the authoring tool we planned before the extension, an idea for after v1. The user decides once the IDE's design starts (user, 2026-11-22).

What a Zed extension can do is in [what can a Zed extension do?](../findings/what-can-a-zed-extension-do.md). For a client, it means:

- **The client itself would be small.** The [language server](../../parts/profile-extension/language-server.md) already holds nearly everything: completion, hovers, checks, navigation, the outline, the formatter, and building on save. That's [why the extension is a thin client](../decisions/why-is-the-profile-extension-a-thin-client-of-a-language-server-in-rust.md), and Zed runs a language server as VS Code does.
- **Its highlighting would be a grammar of its own.** Zed highlights with Tree-sitter, so the extension's TextMate grammar doesn't carry over, and its colors would have to be drawn again in Tree-sitter's queries ([how does the extension color a profile?](../how-it-works/how-does-the-extension-color-a-profile.md)).
- **Authors would have to set the language up themselves.** A profile is known only by its folder, and a Zed extension can't match a file by a glob, so each author adds a `file_types` setting.
- **It would show less than VS Code does.** There's no Dual Input panel, Sync log, Testing panel, or status of a build, since Zed's docs give an extension nothing to draw them with, and none of the extension's own commands, such as Build now, since they describe no command of an extension's own either.

Nobody has looked at what Zed sends as a save's reason. The server builds only on a save the author made by hand, which it learns from `textDocument/willSave` ([what happens when an author saves a profile?](../how-it-works/what-happens-when-an-author-saves-a-profile.md)), so that would have to be checked before a save in Zed builds.
