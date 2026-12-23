---
name: MCP server
also: [mcp, Model Context Protocol, AI tools, AI agent, Claude Code, dualinput-mcp-server, dualinput-mcp-launcher, mcp-launcher, release.txt, rmcp, sync_log, check_test, instrument_paths]
date: 2026-12-17
code: [src/apps/mcp-server, src/apps/mcp-launcher, tools/profile-builder/src/serve/mcp.rs, src/apps/profile-extension/panel/src/mcp.tsx]
replaces: [record/areas/profiles/08-the-mcp-server.md]
---

The MCP server lets an AI tool, such as Claude Code, help someone write a profile, the file that says which of an aircraft's controls Dual Input syncs. It gives the AI what the author has in VS Code, such as live values from the sim, a way to try one control, and a log of what synced.

MCP, the Model Context Protocol, is the common way for a program to offer tools to an AI. This server comes with the [profile extension](../profile-extension.md), our VS Code extension for writing profiles, and works through the Dual Input already running on the author's PC. The docs show authors how to set it up and work with it, in [Use an AI tool](https://docs.dualinput.app/profile-authors/use-an-ai-tool).

## How it works

- [What can an AI tool do through the MCP server?](../../notes/how-it-works/what-can-an-ai-tool-do-through-the-mcp-server.md) Its tools, when they work, and what the AI is told.
- [How is the MCP server set up?](../../notes/how-it-works/how-is-the-mcp-server-set-up.md) The button in VS Code, and the files it copies.
- [How is the MCP server built?](../../notes/how-it-works/how-is-the-mcp-server-built.md) Its programs, what happens at a tool call, and what it costs.
- [How does the MCP server stay on the core's release?](../../notes/how-it-works/how-does-the-mcp-server-stay-on-the-cores-release.md) How it follows Dual Input's updates while the AI tool stays connected.

## Why, and what we found out

- [Why does the MCP server run a language server of its own?](../../notes/decisions/why-does-the-mcp-server-run-a-language-server-of-its-own.md)
- [How does Claude Code talk to an MCP server?](../../notes/findings/how-does-claude-code-talk-to-an-mcp-server.md)

## What changed

- [AI tools find the docs by themselves](../../notes/changes/2026-12-17-ai-tools-find-the-docs.md)
- [AI tools can read how Dual Input works](../../notes/changes/2026-12-17-ai-tools-can-read-how-dual-input-works.md)

## Beside it

- [The language server](language-server.md) does the work behind each tool, as it does for VS Code.
- [The recorder](recorder.md) and [the Sync log](sync-log.md) are two of the features it hands to the AI.
- [How does the profile extension reach the sim?](../../notes/how-it-works/how-does-the-extension-reach-the-sim.md) covers how Dual Input serves several VS Code windows and AI tools at once.
