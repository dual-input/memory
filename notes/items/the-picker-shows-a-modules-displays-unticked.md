---
title: The picker shows a module's displays unticked
about: [profile-extension, profiles/modules]
date: 2026-12-26
type: bug
status: new
minor: true
code: [tools/profile-builder/src/serve/displays.rs, tools/profile-builder/src/serve/sim.rs, src/apps/profile-extension/panel/src/picker.tsx]
---

When a display comes from a module the profile imports, the display picker shows it unticked in the profile, though it syncs. An author would think it doesn't, and tick it, which writes a second copy of it into the profile. The second copy changes nothing in the sim.

The row should show that the display is already picked, and name the module it comes from (user, 2026-12-26). Unticking it there can't work, since the line is in the module's file.

[The picker](../how-it-works/how-does-the-display-picker-work.md) ticks a row by the `displays` block of the file it was opened in, and never looks at what the file imports (`picker_groups` in `sim.rs`). Opened in the module itself, it ticks the row. The `panels` tool of [the MCP server](../how-it-works/what-can-an-ai-tool-do-through-the-mcp-server.md) says `ticked: false` for the same rows, so an AI tool is misled too.

We met it on 2026-12-26, in a profile for the FSReborn Phenom 300E whose G3000 touchscreens are in a module.
