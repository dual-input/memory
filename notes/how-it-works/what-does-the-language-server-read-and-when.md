---
title: What does the language server read, and when?
about: [profile-extension/language-server]
date: 2026-12-06
code: [tools/profile-builder/src/serve.rs, tools/profile-builder/src/serve/convert.rs, tools/profile-builder/src/serve/requests.rs, src/engines/profile-language/src/lib.rs]
---

Its checks read what the author sees, and its builds read what's saved. The [language server](../../parts/profile-extension/language-server.md), `dualinput-profile-builder serve`, keeps the text of each open document as VS Code sends it. It also reads every profile and module in the workspace from disk, so it knows which profiles import each module.

## Open text for checks, saved files for builds

- **Each open document** is held whole, replaced at each change VS Code sends, and dropped when its editor closes.
- **The checks** read each file of a profile through the profile engine's `Files`. A file open in an editor gives its editor's text, and any other comes from disk. So a check of a profile takes in a module's unsaved changes in another tab. When the checks run is in [when does the editor check a profile?](when-does-the-editor-check-a-profile.md).
- **A build** reads every file from disk, never a change still unsaved in another tab. So its bundle is the one `dualinput-profile-builder build` gives from the same files ([what happens when an author saves a profile?](what-happens-when-an-author-saves-a-profile.md)).

## Every profile in the workspace

As it starts, the server reads every profile in the profiles folder's `aircraft/` and every module anywhere under its `modules/`. It reads them again, one at a time, whenever VS Code reports through the protocol's watched files that one changed on disk or was deleted, as by a pull or another program. So it knows which profiles import each module, which these need:

- a module's save, which builds each profile that imports it;
- Rename and Find All References, which reach across every profile that imports a module ([what do Go to Definition, Find All References, and Rename reach?](what-do-go-to-definition-find-all-references-and-rename-reach.md));
- Go to Symbol in Workspace, which finds an entry across every profile and module.

A workspace folder added after the server started is read the same way. [The MCP server](how-is-the-mcp-server-built.md#which-files-it-knows) names one that way, when a tool first names a file in it.

### Which folder is the profiles folder

The profiles folder is the one holding `aircraft/` and `modules/`. An author may open it in VS Code at any of four levels, and each gives the same profiles folder:

- the folder above it, whose `profiles/` holds `aircraft/` or `modules/`;
- the profiles folder itself;
- its `aircraft/`, or its `modules/`, whose parent is the profiles folder.

A folder that's none of these gives a `profiles/` that holds nothing, so nothing is read. A build doesn't depend on this, since it finds a profile's profiles folder from the saved file's own path.

## Its settings

The settings come from the editor's configuration, the section `dualInput`. The server asks for it with `workspace/configuration` once it starts, where the client answers that request. At each change, it reads the section VS Code sends, or asks again where the change carries none. It reads `buildOnSave`, `localFolder`, `dataFolder`, and `syncLog.clearOnPlay`.

## Places in a script

Inside a script, completion, signature help, and hovers come from TypeScript, which reads not the profile but a TypeScript program the profile engine writes for it ([how does the language server run TypeScript?](how-does-the-language-server-run-typescript.md)). The engine's `Program` maps a place in a script to its place in that program, and the server asks TypeScript there. Back the other way, the engine keeps where each piece of the program came from, so each of TypeScript's errors shows at the YAML's line and column.

In a module, the server asks in the program of the first profile that imports the module and holds the script. A profile whose import excludes the script's entry holds none of it. A module nothing imports is a program of its own, checked against its own entries.

The protocol and the profile language count places differently, so the server turns each place one way and back (`serve/convert.rs`):

| | Lines | Columns |
| --- | --- | --- |
| The Language Server Protocol, and TypeScript | From 0 | In UTF-16 code units, as VS Code's strings count them |
| The profile language and the profile engine | From 1 | In characters |

So a heading's `═`, one character, is one unit either way, and a character outside the Basic Multilingual Plane, as `𝄞`, is one column but two units.

## The protocol

The server speaks the Language Server Protocol through `lsp-server` 0.10.0, the crate rust-analyzer's repository publishes for its own server, with `lsp-types` 0.97.0 for the protocol's types (`tools/profile-builder/Cargo.toml`). `lsp-server` runs the protocol on threads and crossbeam channels, with no async runtime. The server's main thread waits on one `select!` over three channels: VS Code's messages, the second thread's finished checks and builds, and what the author's core sends. It also wakes when a pause it's waiting on ends. The connection to the core, for the sim's features, is a socket on a thread of its own, the only part of the server that runs an async runtime ([profile extension](../../parts/profile-extension.md)).

### What it runs for the extension

The extension runs these through `workspace/executeCommand`:

- `dualInput.build` builds a file as a save does, for "Build now", and answers once the build is done.
- `dualInput.removeLocalBundle` deletes a profile's bundle from the local folder.
- `dualInput.importers` lists the profiles on disk whose imports reach a module.
- `dualInput.localFolder` gives the local folder's path, for "Open local folder".
- `dualInput.showVariants` sets which variants a profile's entries show, for the [variant filter](how-does-the-variant-filter-work.md).

The rest of its commands are for the sim's features, the panels, and the MCP server, under the [profile extension](../../parts/profile-extension.md).

The server sends `dualInput/build` after each build of a profile. It names the profile, the saved file that set the build off, the bundle's hash and path in the local folder, its count of errors, and when the bundle was built. At its start, it sends one for each profile whose bundle the local folder holds already, so the extension shows "In the sim" with no save. When the local folder setting changes, it sends one for every profile.

## History

- 2026-12-06: Inside a module's script, TypeScript was asked in the program of the first profile importing the module, whether or not it held the script. An import's `exclude`, new that day, can leave the script out.
- 2026-11-30: The server read only the modules directly in `modules/`. From then on, a module may sit in a subfolder, and an import names it by its path from `modules/`.
- 2026-11-29: The server took the profiles folder to be the workspace folder's `profiles/` alone. An author whose window had `profiles\aircraft\` open saw "Profile not built yet" after each restart until they saved, though the local folder held the bundle and the sim ran it. The server had looked in `profiles\aircraft\profiles\`, read no profile, and announced no bundle. Building each profile as VS Code started was weighed and dropped: a text changed on disk since its last build, as by a pull, would have gone into the sim with no save, where reading what the local folder holds writes nothing.
