---
title: How does VS Code know a file is a profile?
about: [profile-extension]
date: 2026-11-30
code: [src/apps/profile-extension/package.json, src/apps/profile-extension/language-configuration.json]
---

By the folder it's in. The profile extension gives every `.yaml` file under a profiles folder's `aircraft/`, and under its `modules/`, a module in a subfolder included, a language of its own: "Dual Input Profile", whose ID is `dualinput-profile`. A profile is the YAML file that tells Dual Input what to sync in one aircraft, and a module is a file of entries that profiles import. In VS Code's list of languages, this one shows Dual Input's glyph as its icon, drawn by `tools/icons.ts` in a light and a dark form.

The extension names the files in its manifest, `src/apps/profile-extension/package.json`, by two `filenamePatterns`: `**/profiles/aircraft/*.yaml` and `**/profiles/modules/**/*.yaml`. VS Code matches a pattern that holds a `/` against the file's whole path, ignoring case, and a pattern's match wins over the language a file's extension gives (read in VS Code 1.140.0, `workbench.desktop.main.js`, on 2026-11-22). So every other YAML file stays YAML.

## Why the files keep `.yaml`

A file's folder already says what it is: a profile or a module, which also decides what the checker takes in it. A suffix of our own would touch every import, the builder, the core's local folder, and the CI that publishes the profiles, for nothing the folder doesn't say already.

## What a language of its own gives

No other YAML tool acts on a profile. Prettier doesn't format it, and Red Hat's YAML extension doesn't check it, so the extension's own formatter is the one that writes it, and its own checks are the only ones that show.

## The language's configuration

`language-configuration.json` says how VS Code edits the language:

- **Comments** start with `#`, so Toggle Line Comment writes `#`. Inside a script, VS Code takes the lines as JavaScript, which the grammar marks as an embedded language, so it writes `//` there.
- **Brackets** `(` and `[` pair, and close as they're typed.
- **Quotes:** `'` closes itself, outside strings and comments. `"` doesn't, since a profile's YAML values take single quotes alone ([why does every profile have one layout?](../decisions/why-does-every-profile-have-one-layout.md#quotes)).

## The settings it sets for profiles

The extension sets these for the language alone, through `configurationDefaults` in its manifest, so no other file in VS Code changes:

| Setting | Value | Why |
| --- | --- | --- |
| `files.eol` | `\n` | A profile's lines end in LF ([the layout](../decisions/why-does-every-profile-have-one-layout.md)) |
| `editor.defaultFormatter` | The extension, `dual-input.dualinput-profiles` | With a second formatter such as Prettier offered for a profile and neither the default, VS Code formatted nothing on save (2026-11-23) |
| `editor.formatOnSave` | On | Each save writes the layout before it builds ([what does the formatter change?](what-does-the-formatter-change.md)) |
| `editor.formatOnType` | On | VS Code asks the extension where the caret goes only with this on ([where does Enter put the caret in a profile?](where-does-enter-put-the-caret-in-a-profile.md)) |
| `editor.tabSize` and `editor.insertSpaces` | 2, spaces | Each level of a profile indents 2 spaces |
| `editor.rulers` | Column 100, in a gray at 15% opacity | The column comments reflow to and scripts fit in, faint on a dark theme and a light one alike |
| `editor.bracketPairColorization.enabled` | Off | VS Code paints brackets by their depth over any color, and Dual Input picks every color in a profile itself ([why does every author see the same colors?](../decisions/why-does-every-author-see-the-same-colors.md)) |
| `editor.quickSuggestions` | On in strings and other text, off in comments | See below |
| `editor.wordBasedSuggestions` | Off | So the list holds only what the format takes, and no words from the file ([what does completion offer in a profile?](what-does-completion-offer-in-a-profile.md)) |

Quick suggestions are on in strings because a profile is mostly plain values. The grammar marks a plain value as `string.unquoted.plain`, which VS Code counts as a string, and VS Code's default turns quick suggestions off in strings. Its default also turns them off in other text while an inline completion provider, such as Copilot, is on. So until 2026-11-30, no list opened as an author typed a value, or a key with Copilot on, until they pressed Ctrl+Space (read in VS Code's `workbench.desktop.main.js` and vscode-textmate's standard token types, 2026-11-30).

The manifest also sets the colors of every token in a profile, as the default of `editor.tokenColorCustomizations`, which [how does the extension color a profile?](how-does-the-extension-color-a-profile.md) explains.

## History

- 2026-11-30: A module in a subfolder of `modules/` got no language, since the pattern was `**/profiles/modules/*.yaml`, though it imported and built. Quick suggestions kept VS Code's defaults, and word-based suggestions were on.
