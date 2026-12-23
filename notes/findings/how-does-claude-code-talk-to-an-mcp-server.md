---
title: How does Claude Code talk to an MCP server?
about: [profile-extension/mcp-server]
date: 2026-11-29
evidence: measured
seen_on: [Claude Code 2.1.284 and 2.1.330, 2026-11-27 and 2026-11-29, MSFS 2024 for the long result]
code: [experiments/areas/profiles/p05-mcp-revision.mjs, experiments/areas/profiles/p22-tool-list-changed.mjs, experiments/areas/profiles/p22-tap.mjs]
---

It opens with either of MCP's two newest revisions, reads the server's tools again only if the server said they can change, and saves a result that's too long to a file. MCP, the Model Context Protocol, is how a program offers tools to an AI, and our [MCP server](../../parts/profile-extension/mcp-server.md) uses it to let an AI tool help write a profile, the file that says what Dual Input syncs in an aircraft.

We tried two versions on our development machine: 2.1.284, the command-line one installed there, and 2.1.330, the one the Claude desktop app runs. Two probes stood in for a server and logged each message:

- **p05**, on 2026-11-27, logs the first message (`experiments/areas/profiles/results/p05-mcp-revision.txt`).
- **p22**, on 2026-11-29, adds a second tool 1s after the first list. A second script, `p22-tap.mjs`, logs what goes between Claude Code and our real server (`experiments/areas/profiles/results/p22-tool-list-changed.txt`).

## How it opens

MCP's revisions are named by date. 2025-11-25 opens with a handshake, `initialize`. 2026-07-28 dropped it, and each request carries its own version and says who's asking (documented, [the post on 2026-07-28](https://blog.modelcontextprotocol.io/posts/2026-07-28/)). There, a client can ask what a server speaks with `server/discover`.

| Version | 2026-11-27 | 2026-11-29 |
| --- | --- | --- |
| 2.1.284 | `initialize` in its 1 run | `initialize` in 2 runs, `server/discover` in 1 |
| 2.1.330 | `initialize` in its 1 run | `server/discover` in 8 of 10 runs, `initialize` in 2 |

- **One version can open either way,** with the same server and the same command. We don't know what decides it.
- **It falls back.** When the stand-in refused `server/discover`, 2.1.330 went on with `initialize` at 2025-11-25.

So a server for Claude Code has to speak both, and ours does.

## When the tools change

A server can say that its tools changed, with `notifications/tools/list_changed`. MCP has it first declare that they can, with `tools.listChanged` (documented, [MCP's page on tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)).

| The server | Claude Code |
| --- | --- |
| declared it, and says the tools changed | Both versions read the tools again within 4ms. 2.1.330's model then called the new tool |
| didn't declare it, and says so anyway | Both ignored it. 2.1.330's model found no new tool |

At 2026-07-28, it hears of changes through a request that stays open, `subscriptions/listen`:

- **It sends one only to a server that declared it.** With our server as it was before that day's change, which didn't, it sent none. With the changed server, both versions sent one, and had the notification within 1ms.
- **After an error, it asks again 1s later,** and reads the tools again. We tried one error, so we don't know whether it waits longer after several.
- **A second acknowledgment doesn't bother it.** That's what it gets when another server takes over the same connection. It read the tools again 2ms after the notification that followed.

[How does the MCP server stay on the core's release?](../how-it-works/how-does-the-mcp-server-stay-on-the-cores-release.md) is built on these.

## A result that's too long

In MSFS 2024 on 2026-11-29, in the C172SP Classic Passengers, Claude Code in the Claude desktop app asked our server for the [Sync log](../../parts/profile-extension/sync-log.md), the list of what Dual Input did with each change. It got every row of 16 minutes of an author's work, 2,284 of them, in 1,224,060 characters. It took none of it as the result. It saved the text to a file and said it "exceeds maximum allowed tokens".

| The rows as | Characters a row |
| --- | --- |
| JSON laid out for reading | 536 |
| compact JSON | 311 |
| compact JSON, without the fields that hold nothing | 219 |

The newest 100 rows came to 22,966 characters the last way, and [the tool gives 100 at a time](../how-it-works/what-can-an-ai-tool-do-through-the-mcp-server.md#reading-the-sync-log). We didn't look for the length at which Claude Code stops taking a result.

## A parameter it hasn't been told of

In that same session, a new build of our server took over under Claude Code, with a new parameter for that tool, `before`, a row's number. Claude Code still had the old list of tools. It sent `before` anyway, as the text `"4"` and not the number 4. The server read only a number there, so it gave every row again.

Once the server took text too, the same session's calls worked. So **a server whose parameters can change should read a number or a true/false given as text, and answer one it can't read with an error.** An AI that pages back would otherwise take the newest rows for the older ones.

## How far this goes

- **Other AI tools** weren't tried.
- **2.1.284's model called no tool,** since its prompts reached it cut short. What it exchanged with the server is whole.
- **2.1.330's first run on 2026-11-29** isn't in the results, since a later run's log replaced it.
- **The session in the sim** left no file. What it showed was written down that day, without Claude Code's version.
