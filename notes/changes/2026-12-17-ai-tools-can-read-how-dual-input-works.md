---
title: AI tools can read how Dual Input works
about: [profile-extension]
for: [profile authors]
date: 2026-12-17
commits: [c3534b6b]
code: [src/apps/mcp-server/src/tools.rs]
---

An AI tool connected to Dual Input to help write an aircraft's profile can now look up how Dual Input works inside, such as what makes it stop syncing a control. Before, it had only our docs, which say how to write a profile and little about what Dual Input does with it.

AI tools connect through Dual Input's MCP server. Its instructions now link to <https://memory.dualinput.app/llms.txt>, this memory's index, for anything the docs don't explain. The index lists every part of Dual Input, and each part's page lists its notes. The website's build makes both from the notes, so nobody updates them by hand.

We tried it on 2026-12-17 with Claude Sonnet 5.5 and four problems an author could have, such as a control that stopped syncing for the rest of a flight. With the docs alone, it couldn't explain any of them. With this memory, it explained all four, and its answers matched the notes. All four were about Sync, the one part the memory covers in depth so far, and nobody has tried it yet while building a profile in the sim.

**Watch for:** a new address for the index. The instructions name it, in `INSTRUCTIONS`, so change it there too. A profile extension that's already installed keeps the old one.
