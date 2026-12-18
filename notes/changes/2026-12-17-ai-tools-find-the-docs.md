---
title: AI tools find the docs by themselves
about: [profile-extension, docs]
for: [profile authors]
date: 2026-12-17
commits: [b7335858]
code: [src/apps/mcp-server/src/tools.rs]
---

An AI tool connected to Dual Input to help write an aircraft's profile is now told where our docs explain how profiles are written. Before, the author had to find the docs' list of pages and give it to the tool.

AI tools connect through Dual Input's MCP server, which lets them try a profile's entries in the sim and read what happened. The server already told them how to use it, but the docs weren't published when we built it.

Its instructions now link to <https://docs.dualinput.app/llms.txt>, the docs' list of pages for AI tools, and say to read the ones under Profile authors before writing or changing a profile.

**Watch for:** a new address for that list, or a new name for the Profile authors section. The instructions name both, in `INSTRUCTIONS`, so change them there too.
