---
title: Show the sim's errors as underlines
about: [profile-extension]
date: 2026-12-23
type: feature
status: later
code: [tools/profile-builder/src/serve/view.rs, tools/profile-builder/src/serve/sim.rs, src/apps/profile-extension/src/boxes.ts]
---

When the sim refuses a name in a profile, the error shows in a box after the name, where its live value would be. The user would rather see it as an underline, as every other error in the file shows (2026-11-26), and left it for later, as work of its own.

[How does the extension show live values?](../how-it-works/how-does-the-extension-show-live-values.md#when-a-name-is-wrong) lists the errors, and where they're left out. An underline would also put them in VS Code's Problems panel, among the errors that stop a build, which these don't.
