---
title: Why does every author see the same colors?
about: [profile-extension/highlighting]
date: 2026-11-24
rests_on: []
code: [src/apps/profile-extension/src/palette.ts, src/apps/profile-extension/src/extension.ts, src/apps/profile-extension/package.json]
---

Because authors compare profiles, screenshots, and the docs' examples, and a name call, which names something in the sim, is what a profile is made of. So Dual Input colors every token in a profile itself, in a dark palette and a light one, and every author reads the same colors whatever their VS Code theme. Only the editor's background is the theme's (user, 2026-11-22).

We chose this over leaving the colors to each theme, where the same profile would read differently on each author's screen and in each screenshot. The looks themselves are in [how does the extension color a profile?](../how-it-works/how-does-the-extension-color-a-profile.md)

## How it's done

Each step leans on how VS Code reads its settings, which we read in VS Code's own code, in `resources/app/out/vs/workbench/workbench.desktop.main.js`.

1. **Every token takes a scope of ours,** a script's JavaScript among them. The grammar marks a script as `meta.embedded.block.javascript.dualinput-profile`, and the palette names each scope VS Code's JavaScript grammar gives a token in full under it, as `meta.embedded.block.javascript.dualinput-profile keyword.control.flow.js`. VS Code ranks a rule for a longer scope ahead of one for a shorter scope, whatever their parents, so a rule for `keyword` alone lost to Dark+'s for `keyword.control` (measured with `vscode-textmate` 9.3.2 on the JavaScript grammar and the 30 themes of a VS Code 1.147.0 install, 2026-11-22).
2. **The manifest gives every scope its color** as the default of `editor.tokenColorCustomizations`, through `configurationDefaults` in the extension's `package.json`. VS Code keeps it, since it drops only a default for a setting scoped to the application or marked to refuse one.
3. **The dark palette is the default, and the light one goes under `[*Light*]`.** VS Code matches a theme-specific key such as `[*Light*]` against the theme's name and nothing else (read in VS Code 1.140.0, `isThemeScopeMatch`), so every theme whose name holds "Light" gets the light palette.
4. **A theme's name can mislead, so the extension checks its kind.** As it starts, and whenever the theme or `dualInput.colors` changes, it asks VS Code whether the active theme is light, dark, or high contrast. Where that differs from what the defaults give a theme of that name, it writes the right palette under that theme's name, as `[Catppuccin Latte]`, in the author's own user settings, with no prompt. It touches only rules whose scopes are ours, and keeps the author's own rules for that theme, so a theme whose name already gets the right palette loses ours again. A write that fails logs to the Output panel. A high-contrast dark theme takes the dark palette, and a high-contrast light one the light.
5. **It waits out the theme picker's previews.** The picker applies each theme it previews without writing its name to `workbench.colorTheme`, and writes the name once a theme is picked (read in VS Code 1.147.0, `writeConfiguration`). So unless a palette is forced, a check acts only while the active theme is of the kind the named theme declares, and never puts a previewed theme's palette under another theme's name.
6. **`dualInput.colors` forces one,** `dark` or `light`, for a theme that declares the wrong kind; `auto`, the default, goes back. The boxes after `read:` and `on:` lines and the Dual Input panel take the same palette, so a profile reads in one.

### Brackets

VS Code's bracket pair colorization paints brackets gold, violet, and blue by their depth, over any token's color, so the extension turns it off for the language, and brackets take the punctuation's gray. VS Code reads that setting for each file by its language (read in VS Code 1.147.0, `getCreationOptions`; user, 2026-11-22).

VS Code keeps no extension's defaults for a language between sessions, so a profile it restored at startup kept its bracket colors until it was reopened (read in VS Code 1.147.0, `updateCachedConfigurationDefaultsOverrides`; user, 2026-11-23). A language change makes VS Code read the language's settings again (read in VS Code 1.147.0, `_onDidChangeLanguage`), so as it starts, the extension changes each open profile's language to plain text and back (user, 2026-11-24). A profile whose change fails keeps its bracket colors, and the failure is logged to the Output panel.

## What it costs

- **A light theme whose name doesn't hold "Light"**, such as Catppuccin Latte, shows the dark palette the first time a profile opens in it, until the extension writes the light one under its name.
- **An author's own top-level `textMateRules`** in `editor.tokenColorCustomizations` replace the extension's colors, since VS Code replaces a list of rules whole rather than merging it (read in VS Code 1.140.0). An author's own rule under a theme's key for one of our scopes counts as ours, so a palette written there replaces it.
- **The extension writes into the author's settings.** Its rules sit under the theme's key in their user `settings.json`, among their own.

## History

- 2026-11-24: A profile VS Code restored at startup kept its bracket colors until it was reopened, which the user found on 2026-11-23.
