---
name: Highlighting
also: [colors, palette, syntax highlighting, grammar, TextMate grammar, token colors, theme, Shiki]
date: 2026-12-18
code: [src/apps/profile-extension/syntaxes/dualinput-profile.tmLanguage.json, src/apps/profile-extension/src/palette.ts, src/apps/profile-extension/src/syntax.ts, src/apps/profile-extension/src/shiki.ts]
---

Highlighting is how the profile extension colors a profile in VS Code: each name in the sim stands out in amber after its kind in violet, the format's own words are teal, the author's own words green, and every other part has a look of its own. Dual Input picks every color itself, so a profile looks the same to every author, whatever their VS Code theme.

A profile looks the same wherever it shows: in the extension's own panels, on the docs site, and in this memory's browser, which all take their colors from the extension.

- [How does the extension color a profile?](../../notes/how-it-works/how-does-the-extension-color-a-profile.md) gives every look and the grammar behind it.
- [Why does every author see the same colors?](../../notes/decisions/why-does-every-author-see-the-same-colors.md)
- [Why can't a script declare the names Dual Input gives it?](../../notes/decisions/why-cant-a-script-declare-the-names-dual-input-gives-it.md), which is what lets the grammar color them by their spelling alone.
- [What does the editor do with a TODO comment?](../../notes/how-it-works/what-does-the-editor-do-with-a-todo-comment.md)
