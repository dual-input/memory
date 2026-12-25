---
title: What can a Zed extension do?
about: [profile-extension]
date: 2026-11-22
evidence: documented
seen_on: [Zed's docs, 2026-11-22]
---

A Zed extension can bring a language, with its grammar and a language server, but Zed's docs describe no way for it to add a panel, a status bar item, a webview, or a command of its own. Zed is a code editor, and this is what its docs said on 2026-11-22. So a Zed client of the profile extension's [language server](../../parts/profile-extension/language-server.md) would get completion, checks, navigation, and formatting from the same server VS Code runs. It wouldn't get the Dual Input panel, the Sync log, the Testing panel, the status of a build, or the extension's own commands, such as Build now.

We looked because the user weighed Zed as a base for the Dual Input IDE, an authoring app of our own, and that would have settled whether the extension gets a client for Zed too. Both were [dropped](../items/does-the-dual-input-ide-build-on-zed.md) on 2026-12-25.

## What the docs say

- **What an extension provides:** languages, with Tree-sitter grammars and queries, language servers, and default rules for semantic tokens. It can also bring themes, icon themes, snippets, debuggers, and MCP servers ([developing extensions](https://zed.dev/docs/extensions/developing-extensions), [languages](https://zed.dev/docs/extensions/languages)).
- **Language servers:** Zed runs one as VS Code does. That's the part of the extension that does nearly all its work ([why is the profile extension a thin client of a language server in Rust?](../decisions/why-is-the-profile-extension-a-thin-client-of-a-language-server-in-rust.md)).
- **Highlighting:** Zed highlights with Tree-sitter, a parser that builds a syntax tree, rather than with TextMate grammars, which match text by its shape. So the extension's grammar wouldn't carry over ([how does the extension color a profile?](../how-it-works/how-does-the-extension-color-a-profile.md)).
- **Semantic tokens,** the colors a language server computes from its own reading of the code: Zed takes them, but they're "disabled" by default ([semantic tokens](https://zed.dev/docs/semantic-tokens)). Our server sends none anyway.
- **Which files get the language:** an extension matches its language by a file's suffix or its first line, and `path_suffixes` "does not support glob patterns" ([languages](https://zed.dev/docs/extensions/languages)). A user's own `file_types` setting takes globs. A profile is a `.yaml` file known only by its folder ([how does VS Code know a file is a profile?](../how-it-works/how-does-vs-code-know-a-file-is-a-profile.md)), so an extension alone couldn't give it the language. Each author would have to add the setting themselves.
- **What the editor draws:** the docs describe no panel, status bar item, webview, or command of an extension's own. Panels, status bar items, and webviews are proposals on Zed's GitHub, such as [RFC #53403](https://github.com/zed-industries/zed/discussions/53403) and [issue #21208](https://github.com/zed-industries/zed/issues/21208).

The things a Zed client would miss are the ones the VS Code extension draws itself: the Dual Input panel with its status island, where a save's build shows; the Sync log; and the [Testing panel](../../parts/profile-extension/test-notes.md).

## What would settle it today

Reading Zed's docs again, since they change, and the two proposals above. Nobody has done that since 2026-11-22.
