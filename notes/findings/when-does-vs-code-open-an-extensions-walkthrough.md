---
title: When does VS Code open an extension's walkthrough?
about: [profile-extension, profiles/submitting]
date: 2026-12-09
evidence: read in files
seen_on: [VS Code 1.148.0]
code: [src/apps/profile-extension/package.json]
---

When the extension is installed, but only in a window where VS Code's walkthroughs are already running, as after its Welcome page has shown. A walkthrough is the first-run tour an extension can bring. In any other window, installing the extension opens nothing.

The [profile extension](../../parts/profile-extension.md), which people use to write profiles for Dual Input, has a walkthrough of one step, "Get Dual Input's profiles". It never opened after an install from the Marketplace, with one VS Code window open and in focus (user, 2026-12-09), so we looked for why.

## What decides it

We read this in VS Code's own code, `out/vs/workbench/workbench.desktop.main.js`:

- **The part that handles walkthroughs starts only when something asks for it:** the Welcome page, a walkthrough, a walkthrough command, or the Remote Explorer's help view.
- **That part is what notices installs.** An extension installed while it isn't running gets no walkthrough opened.
- **Where it is running,** it opens the walkthrough if all of these hold:
  - this window installed the extension
  - this window was the last one in focus
  - this VS Code profile hasn't seen the walkthrough before, which it records under `workbench.welcomePage.walkthroughMetadata`
  - the setting `workbench.welcomePage.walkthroughs.openOnInstall` is on, as it is by default

By default, `workbench.startupEditor` shows the Welcome page in a window that restores no editors. So someone new to VS Code gets the walkthrough. Someone whose window reopens their files, or who set `workbench.startupEditor` to something else, such as `newUntitledFile`, doesn't.

The PC where ours didn't open fits this. Its `workbench.startupEditor` was `newUntitledFile`, and VS Code's record there, `state.vscdb`, listed walkthroughs only from the day VS Code was installed, and none of Dual Input's.

## Why the extension can't open it itself

Nothing starts the extension after an install in a window with no profiles, since none of its [activation events](../how-it-works/how-is-the-profile-extension-built.md) happens there. The event that would, `onStartupFinished`, would start it in every VS Code window from then on, and its language server with it.

## What we did with it

We changed nothing in the extension. The walkthrough stays, for someone on a new VS Code. The docs don't count on it: [Install the tools](https://docs.dualinput.app/profile-authors/install-the-tools) has authors open a new window and use the button in the Explorer, which shows in any window with no folder open until they have the profiles ([how does an author get the profiles?](../how-it-works/how-does-an-author-get-the-profiles.md)).
