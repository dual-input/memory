---
title: Why does the MCP server run a language server of its own?
about: [profile-extension/mcp-server, profile-extension/language-server]
date: 2026-11-27
rests_on: []
code: [src/apps/mcp-server/src/serve.rs, src/apps/mcp-server/src/tools.rs, tools/profile-builder/src/serve.rs]
---

So an AI tool gets the same answers an author gets in VS Code, whether VS Code is open or not, and we write none of it twice. The [language server](../../parts/profile-extension/language-server.md) is the program that does the work behind our VS Code extension for writing profiles, the files that say what Dual Input syncs in an aircraft. The [MCP server](../../parts/profile-extension/mcp-server.md) gives an AI tool, such as Claude Code, the same features, and starts a copy of that program for each AI session.

We decided this on 2026-11-27, the day the MCP server was designed.

- **The work was already there.** The language server checks and builds a profile, runs an entry in the sim, keeps the Sync log, and drives the recorder. [VS Code's side only draws](why-is-the-profile-extension-a-thin-client-of-a-language-server-in-rust.md). What it sends for drawing is structured, with values as text, so an AI can read it as it is.
- **It works with VS Code closed.** An author who moves from VS Code to their AI tool doesn't find that it stopped working.

## What it was chosen over

- **Sharing VS Code's language server.** It runs only while VS Code does.
- **Talking to the core directly.** The core is Dual Input's program on the PC, and it knows nothing of the profile's files. The MCP server would have had to rebuild most of the language server.
- **Making it a command of the profile builder,** the program the language server is part of. Serving MCP isn't the builder's job.

## Why its tools need a session

The tools that touch the sim work only in a session's flight, in an aircraft the profile covers, as [the same features in VS Code](../how-it-works/how-does-the-extension-reach-the-sim.md#when-it-works) do.

We could have let an AI read values and run entries in any flight, with no session. But then no profile is loaded, and an entry would run differently from how it runs on a crew member's PC. In a session, it runs with the session's profile loaded, just as it does there. So what an AI confirms holds once the profile is in use.

## Why no tool has rules of its own

Each tool is a feature the author already has. It differs only in how it's reached, and in taking a file's path where VS Code has a cursor. When the pilot monitoring runs an entry that only the pilot flying may set, the AI is [refused as the author is](../how-it-works/how-does-run-try-one-entry-in-the-sim.md#when-it-refuses), and the MCP server has no code for that case.

So the author and the AI can't be told different things about one profile, and a fix to a feature reaches both. **A check or a result that only a tool has is a decision of its own, not a detail to add along the way.** There are a few so far:

- `sync_log` gives [100 rows at a time](../how-it-works/what-can-an-ai-tool-do-through-the-mcp-server.md#reading-the-sync-log), since a whole log was too long for an AI to take.
- `status` gives [the folder of the aircraft's package](../how-it-works/what-can-an-ai-tool-do-through-the-mcp-server.md#trying-an-edit), since the path a profile uses doesn't say where the aircraft's files are.
- `instrument_paths` says when its list was cut short, which [the inspector](../how-it-works/how-does-the-instrument-inspector-work.md) doesn't.

## What it costs

- **Memory.** Each AI session runs its own language server, with [a copy of TypeScript](../how-it-works/how-is-the-mcp-server-built.md#what-it-costs) in it.
- **A core that serves several at once.** It served one VS Code window at a time, and an AI tool and a window would have kept taking the sim from each other. Now [each gets its own part](../how-it-works/how-does-the-extension-reach-the-sim.md#several-windows-and-ai-tools-at-once).
- **Two copies of the files' text.** VS Code's language server has the author's unsaved text, and the MCP server's has the files on disk. An author who wants the AI to see an edit has to save it.
