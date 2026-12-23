---
title: What happens when an author saves a profile?
about: [profile-extension]
date: 2026-12-05
code: [tools/profile-builder/src/serve.rs, tools/profile-builder/src/serve/worker.rs, src/apps/profile-extension/src/builds.ts, src/apps/profile-extension/src/extension.ts]
---

The formatter lays the file out, and then a save the author made builds the profile into the [local folder](what-is-the-local-folder.md), the folder of bundles an author built on their own PC. So a test session reloads it on every PC in the flight within seconds. A bundle is a profile built into the one file a core flies ([what does a bundle hold?](what-does-a-bundle-hold.md)).

The formatter runs first since the extension turns on VS Code's format on save for profiles ([what does the formatter change?](what-does-the-formatter-change.md)). The build is the profile extension's language server's, `dualinput-profile-builder serve`. The docs show authors what a save does in a flight, in [Testing](https://docs.dualinput.app/profile-authors/testing).

## Which saves build

A save with Ctrl+S or File > Save builds, since VS Code marks it as manual, with autosave on or off. A save VS Code makes on its own, after a delay or as the focus moves, builds nothing, since with `files.autoSave` on every pause in typing would reload the crew's cockpits (read in VS Code 1.140.0, `workbench.desktop.main.js`). The server takes each save's reason from the Language Server Protocol's `textDocument/willSave`, and builds on the save that follows a manual one. The user settled these on 2026-11-21 and 2026-11-22.

- **A profile's save** builds that profile, and writes its bundle into the local folder.
- **A module's save** builds each profile that imports it, for its errors, and writes the bundles only of those the local folder already holds. So a module's save never makes a bundle for a profile nobody is testing.

A build reads the files as they're saved, never a change still unsaved in another tab, so its bundle is the one `dualinput-profile-builder build` gives from the same files, as CI would ([what does the language server read, and when?](what-does-the-language-server-read-and-when.md)). It runs on the server's second thread, so it never holds up completion or a hover ([how does the language server run TypeScript?](how-does-the-language-server-run-typescript.md)).

How a bundle is written into the folder, and why a failed build writes nothing and leaves the last good bundle in place, is in [what is the local folder?](what-is-the-local-folder.md) A save that changes nothing writes the same bytes, which move nothing, since the core compares hashes. What happens once the bundle is written, through to every cockpit, is [how does a test session reload the profile?](how-does-a-test-session-reload-the-profile.md)

## Where the author sees it

The Dual Input panel's status island shows the build: "Building" from the moment a save's build starts, then "Loading" in the same place, and once the save settles, the bundle's short hash, its first 7 hex digits, with whether the sim runs it. A failed build shows its errors there instead. [How does the Dual Input panel work?](how-does-the-dual-input-panel-work.md#the-build) has each state, and why a save may not be in the sim. The Problems panel shows the errors too, as squiggles in the file, and the Output panel's "Dual Input Profiles" holds each build's report.

## When VS Code starts

At its start, `serve` announces each bundle the local folder already holds, rather than building every profile, so the island shows "In the sim" at once and nothing is written. Building each profile at the start would cost only the build where nothing changed, since a core skips a bundle the session already runs. But text changed on disk since its last build, as by a pull, would go into the sim with no save (2026-11-29). Which folder it reads the profiles from, however the author opened the workspace, is in [what does the language server read, and when?](what-does-the-language-server-read-and-when.md)

## A bundle left behind

A bundle left in the local folder matters at a session's start. A core pins its own local bundle when it's the pilot flying's, so a bundle from Monday's test is what the crew flies on Friday whenever its author is the pilot flying ([which bundle does a session fly?](which-bundle-does-a-session-fly.md)). "Remove local bundle" deletes it. It moves no pin in a session already held, so remove it before you host.

## Commands and settings

| Command | Does |
| --- | --- |
| Dual Input: Build now | Saves the file, then builds as a save the author makes does, for when building on save is off. On a file with no changes, which a save doesn't send to the server, it asks for the build itself. On a module nothing imports, it says so |
| Dual Input: Remove local bundle | Deletes this profile's bundle from the local folder. In a module, it asks which importing profile's |
| Dual Input: Open local folder | Shows the local folder in File Explorer |

| Setting | Default | Does |
| --- | --- | --- |
| `dualInput.buildOnSave` | On | Builds each save the author makes. Off is for an author who edits only for a pull request and never tests in Dual Input |
| `dualInput.localFolder` | Empty, for `%APPDATA%\DualInput\profiles\local\` | The folder bundles go into, such as a development core's `profiles.local` |

## History

- 2026-12-05: The status island had no "Building", since `serve` reported a build only once it was done. A save's build also checked every write function again, where it now finds those the check that ran as typing paused already checked.
- 2026-11-29: A workspace opened at `profiles/aircraft/` showed its profile "not built" after each restart, though the sim ran its bundle, since `serve` looked one folder too deep and announced nothing. Building every profile at the start was weighed then and turned down, for the reason above.
- 2026-11-28: The status bar showed the build too, as "Dual Input 1a2b3c4", with a failed save's count of errors. It went since the status island says more: the user found it beside VS Code's own "Dual Input Profile" language item, ambiguous and of no use, and its count of errors repeated VS Code's count of problems (user, 2026-11-28).
