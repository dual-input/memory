---
title: How does the MCP server stay on the core's release?
about: [profile-extension/mcp-server]
date: 2026-11-29
code: [src/apps/mcp-launcher/src, src/apps/mcp-server/src/main.rs, src/apps/mcp-server/src/serve.rs]
---

The AI tool runs a small launcher, and the launcher runs the server of whichever release Dual Input is on, swapping it for another when that changes while the AI tool stays connected. The [MCP server](../../parts/profile-extension/mcp-server.md) is what lets an AI tool, such as Claude Code, help write profiles, the files that say what Dual Input syncs in an aircraft. The core is Dual Input's program on the PC, which the server gets everything about the sim from.

## Why it follows the core

The core [serves only programs of its own release](how-does-the-extension-reach-the-sim.md#only-the-same-release), and Dual Input updates only once the sim is closed. So the newest release is often the wrong one, and the server follows the core instead. It can go back a release as well as forward.

The author does nothing for it. The AI tool sees one slow answer.

## A swap, step by step

1. **The server notices.** Its language server reports that the core is on another release. The server writes that release on its error output and ends. An exit code couldn't carry a version.
2. **The launcher gets that release's programs.** If the release has a folder in `mcp\` already, it uses that. Otherwise it downloads the release's VS Code extension from GitHub, which carries them, and takes the server and the profile builder out of it. They go into a temporary folder that's then renamed, so two launchers downloading at once never write into one folder.
3. **It writes the release into `release.txt`** and starts the new server.
4. **It repeats what the new server missed:** the AI tool's opening message, if its revision of MCP has one, and then every request the old server hadn't answered, in order. The AI tool has already had an answer to its opening, so the launcher drops the second one.

[How is the MCP server set up?](how-is-the-mcp-server-set-up.md#what-set-up-copies) shows the folder. An extension that updates puts its own release's programs there, so often there's nothing to download.

With Dual Input closed, there's no core to follow, and the server stays on the release it has.

## As the launcher starts

It deletes the folders of old releases. It keeps the one `release.txt` names, and the newest, which an updated extension may have just added for Dual Input's next release. A folder that another AI session's server runs from can't be deleted, and goes at a later start.

It starts a server only at the AI tool's first message, of the release in `release.txt`, or of the newest folder if that file names none.

## When no server can start

With no network, or a release whose extension carries no server, the launcher answers each waiting request with an error that says why, and the AI can tell the author. It tries again at the AI tool's next message. Until then every tool fails, `build` and `format` too, though neither needs the sim.

One request gets no error: `subscriptions/listen`, with which an AI tool on MCP's newest revision asks to hear of changes. It waits for the next server. Claude Code [asks again 1s after an error](../findings/how-does-claude-code-talk-to-an-mcp-server.md#when-the-tools-change), so answering it would start a download every second.

If the server stops for any other reason, the waiting requests get "Dual Input's MCP server stopped", and the next message starts it again.

## When the tools differ

Another release may have other tools, and an AI tool keeps the list it read. So the server declares that its tools can change (`tools.listChanged`), and says that they changed each time an AI tool opens a connection, or the launcher repeats the opening to it. It says so every time because it can't tell whether the AI tool had read another server's list. Claude Code reads them again when told.

That needs both servers to be from 2026-11-29 or later. A session that opened with an older one, or was swapped back to one, keeps the tools it has until it reconnects.

## The launcher itself

It changes only when the extension does, which copies a newer one in. An author who never opens VS Code again keeps an old one, and it goes on working, since it reads only the ID and the method of each message.

It trusts what it downloads as VS Code trusts an extension from a release, because it comes from GitHub over HTTPS. It's the only one of these programs that downloads anything.

## What's not tested

- **A swap between two real releases,** download included. On 2026-11-28 we tried it by hand with a stand-in for an older server. The launcher started the real one, repeated the opening, and answered the waiting request. For a release whose folder wasn't there, it gave GitHub's 404 as the error, then started the server at the next request once the folder was there (`experiments/areas/profiles/results/2026-11-28-stage-22o-bench.txt`).
- **Such a swap under Claude Code.** Its parts were tried with a stand-in server, in [how does Claude Code talk to an MCP server?](../findings/how-does-claude-code-talk-to-an-mcp-server.md)

## In the code

- `main.rs` in the launcher has the loop, the cleaning, and the download's address. `route.rs` decides what to repeat, hold, or answer with an error. `fetch.rs` downloads and unpacks.
- `WANTS`, the line the server writes as it ends, is in the launcher's `main.rs` and in the server's `serve.rs`. Change both together, and remember that an old launcher has to understand a new server.

## History

- 2026-11-29: The server said nothing of its tools, so Claude Code kept the list it had read from the server before. The launcher answered `subscriptions/listen` with an error like any other request. A launcher from before that day still does, until a newer extension replaces it.
- 2026-11-27: As it started, the launcher deleted every folder but the one in `release.txt`, and so the one an updated extension had just added.
