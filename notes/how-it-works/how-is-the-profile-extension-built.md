---
title: How is the profile extension built?
about: [profile-extension]
date: 2026-11-29
code: [src/apps/profile-extension/package.json, src/apps/profile-extension/src/extension.ts, src/engines/profile-language/src/lib.rs, tools/profile-builder/src/serve.rs, tools/lib/vsix.ts, tools/lib/profile-extension.ts]
---

In four parts: an engine of the editor's features, a language server that runs them, a thin VS Code extension that starts the server, and a packer that writes the `.vsix`, the file VS Code installs an extension from. The extension holds only what VS Code alone can draw, and the server does nearly everything else, as [why is the extension a thin client of a language server in Rust?](../decisions/why-is-the-profile-extension-a-thin-client-of-a-language-server-in-rust.md) explains.

| Part | Where | What it holds |
| --- | --- | --- |
| `profile-language` | `src/engines/profile-language`, an engine beside `profile-build` | The editor's features over the profile engine: the outline and folding, completion and snippets, hovers, Go to Definition, references and renames, the quick fixes, the formatter, indentation as an author types, and the test notes. It takes text and gives results, reads no file, and runs no TypeScript, so `cargo test` covers it whole |
| The [language server](../../parts/profile-extension/language-server.md) | `serve`, a command of `dualinput-profile-builder`, in `tools/profile-builder` | The Language Server Protocol over stdin and stdout, the open documents, the engine's checks, TypeScript's language service, and building each save into the [local folder](what-is-the-local-folder.md) |
| The extension | `src/apps/profile-extension`, in TypeScript | Starting the server, and what only VS Code draws: the grammar that colors a profile, the commands, the settings, the webviews of the Dual Input panel, the Sync log, and the Testing panel, and the Output panel's "Dual Input Profiles" |
| The packer | `tools/lib/vsix.ts`, run by `tools/lib/profile-extension.ts` | Writing the `.vsix`, as [why do we pack the extension ourselves?](../decisions/why-do-we-pack-the-profile-extension-ourselves.md) gives |

`profile-language` counts every place from 1, the column in characters, as the profile engine does, and the server turns each into the protocol's places and back ([what does the language server read, and when?](what-does-the-language-server-read-and-when.md)).

Inside the extension, the webviews' own code is in `panel/`, `sync-log/`, and `tests/`, and [getting and submitting profiles](../../parts/profiles/submitting.md) is in `src/profiles-folder/`. In the server, the sim's features, the Sync log, the test notes, and the MCP server's needs are the rest of `tools/profile-builder/src/serve/`. Each has notes of its own under the [profile extension](../../parts/profile-extension.md).

## Where each one lives, and why

The builder stays in `tools/`, which holds what builds Dual Input's parts. The builder builds one of them, profiles, and nothing bars a tool from shipping, so its `serve` ships inside the `.vsix` without moving.

The extension sits in `src/apps/`, where the code map put the Dual Input IDE, the authoring tool we plan after v1, which the extension stands in for until then. The root `Cargo.toml` lists it in `exclude`, as it does `src/apps/desktop`, since its members' `src/apps/*` would otherwise take it for a Rust crate.

## How the extension is made

- **One file.** esbuild bundles `src/extension.ts` into one CommonJS file for Node 20, with `vscode` left out, since VS Code loads `main` with `require` and provides `vscode` itself. So the `.vsix` carries no `node_modules`.
- **No npm dependencies of its own.** Its manifest, `src/apps/profile-extension/package.json`, names none and isn't an npm workspace. The root's `package.json` holds `vscode-languageclient`, Microsoft's client for language servers, which the bundle takes in, and `@types/vscode`, which the root's TypeScript checks it against.
- **The programs it carries.** The `.vsix` holds the builder at `bin/dualinput-profile-builder.exe`, which the extension starts as `serve`. Beside it in `bin/` are the MCP server's two programs, `dualinput-mcp-launcher.exe` and `dualinput-mcp-server.exe`. The builder is a Windows program, so the extension is for Windows alone.
- **The lowest VS Code it takes** is 1.106.0, in `engines.vscode`, with `@types/vscode` at the same version. The Dual Input panel sits in the secondary side bar, which VS Code gives an extension's views from 1.106.0.
- **Its identity** is `dual-input.dualinput-profiles`, its publisher `dual-input` and its name `dualinput-profiles`, and its display name "Dual Input Profiles". The packed manifest takes Dual Input's own version, so the extension's version names the release whose engine it checks and builds with ([which release does the extension check and build with?](which-release-does-the-extension-check-and-build-with.md)).
- **Its tests.** Its parts that don't import `vscode`, such as the text a build's result shows and the grammar's scopes, have `*.test.ts` files that `node --test` runs, as `tools/check.ts` runs every one. What only VS Code shows is checked by hand.

## When it starts

VS Code starts the extension on any of its activation events in the manifest:

- a file opens in the language `dualinput-profile`;
- the workspace holds a file matching `**/profiles/aircraft/*.yaml`, so a checkout of the profiles starts it with no file open;
- the workspace holds `.dualinput/state.json`, which marks the profiles folder the extension got the author, so it can bring the folder up to date as VS Code starts;
- VS Code hands it a `vscode://dual-input.dualinput-profiles/` link, which submitting profiles uses, from [linking Discord](how-does-linking-discord-work.md) and from a submission's "Open in VS Code".

As it starts, it creates the Output panel "Dual Input Profiles", starts `bin/dualinput-profile-builder.exe serve` through `vscode-languageclient`, and gives the server its settings section, `dualInput`, and a watcher on the profiles' and modules' files. The server writes its log, each build's report among it, to stderr, which the client shows in that panel, since its stdout carries the protocol. A server that fails to start leaves the commands working, and the client shows why.

"Dual Input: Restart language server" stops the server, if it's running, and starts it again. The setting `dualInput.trace.server`, `off` by default, logs each message between the two in the same panel: `messages` its name, and `verbose` what it carries too. The client reads it by the server's ID, `dualInput`.

The docs show authors installing it in [Install the tools](https://docs.dualinput.app/profile-authors/install-the-tools).

## History

- 2026-11-29: The extension had no Testing panel.
- 2026-11-28: The extension also drew a status bar item with each build's short hash, until the Dual Input panel's status island, which shows the same, replaced it.
- 2026-11-27: The `.vsix` carried the builder alone, until stage 22o added the MCP server's two programs.
- 2026-11-22: The lowest VS Code was 1.91.0, the lowest `vscode-languageclient` 11.0.1 takes, until stage 22g's Dual Input panel needed the secondary side bar.
