---
title: How is the MCP server set up?
about: [profile-extension/mcp-server]
date: 2026-11-28
code: [tools/profile-builder/src/serve/mcp.rs, src/apps/profile-extension/panel/src/mcp.tsx, tools/lib/dev-build.ts]
---

With one button in VS Code and one paste into the AI tool: **Set up** copies the server's programs into Dual Input's data folder, and the author then gives their AI tool a command that runs them. The [MCP server](../../parts/profile-extension/mcp-server.md) connects an AI tool, such as Claude Code, to the Dual Input on the author's PC, to help write profiles, the files that say what Dual Input syncs in an aircraft.

The docs walk an author through it, in [Use an AI tool](https://docs.dualinput.app/profile-authors/use-an-ai-tool). After that, VS Code can stay closed, and the server [follows Dual Input's updates by itself](how-does-the-mcp-server-stay-on-the-cores-release.md).

## In VS Code

"MCP server" is the last section of the [Dual Input panel](how-does-the-dual-input-panel-work.md), below the recorder's.

| State | What it shows |
| --- | --- |
| Not set up | "Hook your AI agent up to Dual Input's dev tools.", with **Set up** |
| Set up | Two buttons that copy, **Claude Code** and **JSON** |
| Failed | "Couldn't set it up.", with the file or folder and Windows' error, and **Try again** |

It counts as set up once the launcher, the program the AI tool runs, is in its folder. There's no Update button, since nothing needs one.

**Claude Code** copies a command for a terminal:

```sh
claude mcp add --scope user dualinput -- "<the launcher's full path>"
```

`--scope user` makes the server available in every folder the author opens Claude Code in. That works because each tool takes a file's full path, so the server doesn't care where it was started.

**JSON** copies a block for a settings file:

```json
{ "mcpServers": { "dualinput": { "command": "<the launcher's full path>" } } }
```

Other AI tools may name `mcpServers` differently. We can't know which tool an author has, so they paste it themselves. Adding it to an AI tool's settings for them, or using VS Code's own way for an extension to offer an MCP server, waits until someone asks.

## What Set up copies

The [extension's download](how-is-the-profile-extension-released.md#what-the-build-packs) already carries the programs in its `bin\`, so setting up downloads nothing.

```text
%APPDATA%\DualInput\mcp\
  dualinput-mcp-launcher.exe      what the AI tool runs
  release.txt                     the release the launcher last ran
  <release>\                      one folder for each release
    dualinput-mcp-server.exe
    dualinput-profile-builder.exe
```

The two programs of a release go into a temporary folder first, which is then renamed, so the launcher never starts a server that's half copied.

**When the extension updates,** it brings the folder up to date as VS Code starts it. It adds its own release's folder if that's missing, and replaces the launcher if it changed. It leaves `release.txt` alone, since Dual Input itself may still be on the older release. Windows won't overwrite a program that's running, so a running launcher is renamed out of the way, and goes on running until the AI tool starts it again.

## Why the programs are in the data folder

[Dual Input's data folder](where-does-the-core-keep-its-files.md) isn't the folder Dual Input is installed in, and that's what matters. Velopack, which installs and updates Dual Input, stops every program running from inside the install folder at each update (read in Velopack's source, `force_stop_package`). There, each update would end the AI tool's server at the very moment it has to follow the update. Uninstalling Dual Input deletes the data folder, so the programs go with it.

A server takes its data folder from where it sits: the one that holds its `mcp\`. It gives the language server that folder, and the [local folder](what-is-the-local-folder.md) inside it, where builds go. So a server set up in another data folder, as for a development copy, never builds into the author's own.

## Inside the Claude desktop app

Windows gives some packaged apps, the Claude desktop app among them, a private copy of what they write in AppData, which other programs don't see. An AI tool running in there still reaches the real files. Since Windows 10 1903, only new files and folders made directly in `Local` or `Roaming` go to the private copy, and a write inside a folder that already exists goes to the real one (documented, [how packaged desktop apps run](https://learn.microsoft.com/en-us/windows/msix/desktop/desktop-to-uwp-behind-the-scenes)). Dual Input has made its data folder long before.

In the sim on 2026-11-28, a build from Claude Code inside that app reached the real local folder, and the session loaded it (`experiments/areas/profiles/results/2026-11-28-mcp-in-the-sim.txt`).

The same rule catches a developer who sets up a PC from inside that app. `node tools/setup.ts` puts the MSFS SDK in a new folder directly in `Roaming`, `%APPDATA%\cargo-msfs\`. On 2026-10-23 that folder landed in the app's private copy, where a build outside the app wouldn't find it. A new folder inside the sim's `Community`, which was there already, reached the real one on 2026-11-05. Both were seen on our development machine, and no results file holds them. The comments in four experiments, such as `experiments/areas/interface/p19-efb-input/build.mjs`, say otherwise of `Community`.

## Known limits

- The first setup needs VS Code and the extension.
- The data folder is in `Roaming`, so a company account that copies that folder between PCs copies these programs too.

## Working on it

- `set_up` and `refresh` in `serve/mcp.rs` do the copying. Only a language server started from the extension's `bin\` refreshes the folder, so the MCP server's own never does. No test replaces a launcher while it runs: the tests copy over files nobody is using.
- The programs' names are in `serve/mcp.rs`, the launcher's and the server's `main.rs`, `tools/lib/profile-extension.ts`, `tools/lib/dev-build.ts`, and `tools/bench/mcp.ts`. Change them together.
- A rebuild keeps its version, so the extension finds that version's folder there and leaves the old server and builder in it. `node tools/build.ts switch` swaps the programs itself, if `mcp\` exists (`swapMcpPrograms` in `dev-build.ts`).
- The panel's dev page, `profile-extension`, shows each state, as `mcp-not-set-up`, `mcp-set-up`, and `mcp-failed`.

## History

- 2026-11-27: A server run from another data folder built into the author's own local folder, since the language server falls back to that one when it isn't told which to use. The first run from end to end showed it.
- 2026-11-27: The design showed the setup's text in the panel, with a button to copy it. Two buttons that say what they copy take its place.
