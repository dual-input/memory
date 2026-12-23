---
title: How is the MCP server built?
about: [profile-extension/mcp-server]
date: 2026-11-28
code: [src/apps/mcp-server, src/apps/mcp-launcher, tools/profile-builder/src/serve.rs, tools/profile-builder/src/serve/sim.rs, tools/bench/mcp.ts]
---

It's two small programs in front of the language server that VS Code already uses: a launcher that the AI tool starts, and the server itself, which turns each tool call into the commands VS Code would send. The [MCP server](../../parts/profile-extension/mcp-server.md) gives an AI tool, such as Claude Code, the features of our VS Code extension for writing profiles, the files that say what Dual Input syncs in an aircraft.

```text
AI tool ── launcher ── MCP server ── language server ── the core ── the sim
           (MCP)       (MCP)         (LSP)              (WebSocket)
```

| Program | Code | What it does |
| --- | --- | --- |
| `dualinput-mcp-launcher.exe` | `src/apps/mcp-launcher` | Passes messages between the AI tool and the server, and [swaps the server](how-does-the-mcp-server-stay-on-the-cores-release.md) when Dual Input changes release |
| `dualinput-mcp-server.exe` | `src/apps/mcp-server` | Holds [the tools](what-can-an-ai-tool-do-through-the-mcp-server.md), and starts a language server of its own |
| `dualinput-profile-builder.exe serve` | `tools/profile-builder` | [The language server](../../parts/profile-extension/language-server.md): checks and builds profiles, and talks to the core, Dual Input's program on the PC |

The launcher and the server are separate because the launcher has to stay the same while the server changes with every release. [Why does the MCP server run a language server of its own?](../decisions/why-does-the-mcp-server-run-a-language-server-of-its-own.md) has the reasons for the third. From there on, everything goes the way it does for VS Code, in [how does the profile extension reach the sim?](how-does-the-extension-reach-the-sim.md)

## What happens at a tool call

1. **The server reads the files again.** The AI edits them with its own tools, so the server compares what's on disk with what the language server last got, and sends what changed. There's no file watcher, since nothing needs an edit before the next tool runs.
2. **It sends the panel's own commands**, such as `dualInput.panel.open` and `dualInput.panel.run`, over LSP, the Language Server Protocol, which editors use to talk to such a server.
3. **It answers from what the language server sends back.** The server keeps the last of each: the panel's contents, the live values, the Sync log's rows, the builds, and the errors.

Two rules keep a quick AI from crossing its own work:

- **An edit goes first.** The language server holds a Run, a Record, or a Play until the core has the profile built from the latest edit, for at most 5s. VS Code gets the same from it, so a Run right after typing runs what was typed.
- **One panel, one tool.** The language server has one panel for each client. So `run`, `panels`, `instrument_paths`, `record`, `stop`, and `play` wait for each other, even when an AI calls several at once.

## Which files it knows

Each tool names a file by its full path. The server takes the nearest folder above it that holds `profiles/aircraft/` as the workspace, and tells the language server of it the first time. So it doesn't matter which folder the AI tool was started in.

## Two revisions of MCP

The server speaks 2026-07-28, MCP's newest revision, and 2025-11-25, whichever the AI tool opens with, because [Claude Code opens with either](../findings/how-does-claude-code-talk-to-an-mcp-server.md#how-it-opens). Its answer to `server/discover`, the newest revision's opening, also lists three older ones, back to 2024-11-05. No run has tried those.

It gets them from `rmcp`, the official Rust SDK, pinned at 3.12.0. The newest revision changed how every request is made, and the SDK follows such changes so we don't have to. When we picked it, on 2026-11-27, MCP's own post called its support for 2026-07-28 "in beta" (documented, [the post on 2026-07-28](https://blog.modelcontextprotocol.io/posts/2026-07-28/)).

The launcher uses no MCP library. It reads only each message's ID and method, so there's little in it to update when MCP changes.

## A Cargo workspace of its own

`src/apps/mcp-server` isn't in the repository's main Cargo workspace. In one build, Cargo turns on a crate's features for everything that uses it, and `rmcp` turns on random IDs in `uuid`. That gave the core's own crates a source of randomness, which [they mustn't have](how-does-a-handler-wait-do-slow-work-or-draw-an-id.md#ids-and-random-bytes), and the check of their dependencies failed (measured 2026-11-27). The desktop app is apart for the same reason.

So it has its own `Cargo.lock`, builds into `target/mcp-server`, and depends on no crate of ours. `tools/check.ts` runs its formatting, lints, and tests separately, and fails if its version differs from the main workspace's. The launcher stays in the main one.

## What it costs

Measured on our development machine on 2026-11-28, with the sim closed. The call times are in `experiments/areas/profiles/results/2026-11-28-stage-22o-bench.txt`.

| | Measured | Budget |
| --- | --- | --- |
| Time the launcher and the server add to a tool call, over 20 `status` calls | At most 0.6ms | 10ms |
| What the two add to the extension's download, of 7.57 MB in all | 1.64 MB | 5 MB |

Each AI session runs its own server and its own language server. An AI tool never asks for completion, hovers, or signature help, and the server says so when it connects. So the language server loads one copy of TypeScript, not the two it loads for VS Code, though no test checks that. One copy took [about 43 MB of memory](../findings/how-fast-does-the-language-server-answer-inside-a-script.md) when we measured it on its own.

## Trying a change to it

`node tools/bench.ts authoring` drives the launcher and the server with a stand-in for an AI tool, against a core with a stand-in sim. The stand-in is in `tools/bench/mcp.ts`, and opens with both revisions.

## In the code

- `files.rs` in the server finds the workspace and sends the edits, `serve.rs` starts the language server and keeps what it says, and `tools.rs` has the tools.
- The language server's commands made for the MCP server are `dualInput.status` and `dualInput.lastRun`. The rest are VS Code's own: the panel's, the Testing panel's, and `dualInput.build`.
- If the language server stops, the server ends too, and the launcher starts it again at the AI tool's next message.
- `HOLD_AT_MOST` in `tools/profile-builder/src/serve/sim.rs` is the 5s. Change it with `SETTLED_WITHIN` in `tools.rs`, which waits a little longer.

## History

- 2026-11-27: Record and Play weren't held for an edit, so a Play right after one played the profile from before it. Two tools at once could also cross on the one panel. A code review found both the day the server was built.
- 2026-11-27: The plan was to speak only 2026-07-28, until a stand-in server showed Claude Code opening with 2025-11-25, and to keep the server in the main Cargo workspace.
