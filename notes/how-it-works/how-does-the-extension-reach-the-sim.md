---
title: How does the profile extension reach the sim?
about: [profile-extension, architecture/core/clients]
date: 2026-12-04
code: [src/features/authoring/core/src/lib.rs, src/features/authoring/core/src/live.rs, src/features/authoring/core/src/names.rs, src/engines/messages/src/authoring.rs, tools/profile-builder/src/serve/connection.rs, tools/profile-builder/src/serve/sim.rs]
---

Through the Dual Input already running on the author's PC, which it connects to and asks to read and write for it. The [profile extension](../../parts/profile-extension.md) is the VS Code extension people write profiles in, the files that say what Dual Input syncs in an aircraft. With the sim running, it shows [live values](how-does-the-extension-show-live-values.md), [runs single entries](how-does-run-try-one-entry-in-the-sim.md), and lists the cockpit's displays, and all of that takes this one route.

```text
VS Code ── the extension ── language server ──┐
                                              ├── the core: authoring ── sim-variables ── the sim
AI tool ──── MCP server ─── language server ──┘
```

- **The extension** draws what VS Code can draw, and decides nothing.
- **Its [language server](../../parts/profile-extension/language-server.md)**, `dualinput-profile-builder serve`, knows the files. It says which names to watch, builds the open text, and turns what comes back into boxes, buttons, and the [Dual Input panel](how-does-the-dual-input-panel-work.md). [The MCP server](../../parts/profile-extension/mcp-server.md), which gives AI tools the same features, starts a language server of its own for each AI tool.
- **The core** is Dual Input's program on each pilot's PC. Its feature `authoring` serves the language servers, and watches and sets things in the sim through [`sim-variables`](how-does-sim-variables-share-watches-and-actions.md), the part that syncing a crew's switches also uses. So a value an author tries goes the way another pilot's change would.

`authoring` ships in every copy of Dual Input, and does nothing until a language server connects.

## Finding the core

The language server reads the core's port from `port.json` in Dual Input's data folder ([why a file](../decisions/why-do-programs-outside-the-sim-find-the-core-through-a-port-file.md)) and opens a WebSocket to it on 127.0.0.1. The folder is `%APPDATA%\DualInput\`, or the one the setting `dualInput.dataFolder` names, as for a development copy of the core.

- **It keeps trying.** With no socket, it tries again every 2s, so VS Code and Dual Input can start in either order. A core that crashed leaves a port file that leads nowhere, which is only tried again.
- **It starts again from what's open.** A message sent with no socket is lost, so the server sends the open files' names, the open text, and the panel's tool again on each new one. After Dual Input restarts, the author gets everything back with no edit.
- **It needs no password.** Any program on the PC can already write to the sim through SimConnect, the sim's own interface for programs, so a password here would protect nothing. [Web pages can't open it](../decisions/why-does-the-core-accept-a-websocket-only-with-the-sims-origin-or-none.md).

## Only the same release

`authoring` serves only an extension of the core's own version. The two can differ for a while, since VS Code updates the extension as soon as a release is out and Dual Input waits for the sim to close ([which release does the extension check and build with?](which-release-does-the-extension-check-and-build-with.md)). Then the server sends no commands, and the panel names the older one to update.

Two different builds can also carry one version, as when an installed Dual Input answers an extension built from newer code. They keep talking, and the panel mentions it only if [a save doesn't reach the sim](how-does-the-dual-input-panel-work.md#why-a-save-isnt-in-the-sim).

## What goes across

The messages are the ones [every program that connects to the core](how-does-a-client-talk-to-the-core.md) uses. The server sends three commands:

| Command | Carries | Sent |
| --- | --- | --- |
| `authoring.open` | Each name on the open files' `read:` and `on:` lines, and whether to read its value or count its firings. Also the session's profile built from the open text, or its first build error, when that changed | 300ms after typing pauses, and as files open and close |
| `authoring.panel` | Which tool the panel shows: Run with its entry and the value typed, the display picker with its row, the instrument inspector with its row or the instrument and branches it walks, or nothing | As that changes |
| `authoring.run` | One entry, and a value, a number of steps, or nothing | When the author clicks Run |

An answer says only that the core took the command. What came of it shows in the slice `authoring`, the piece of the core's state that the server watches:

- **where things stand:** the core's version, whether there's a session and a flight, the loaded aircraft, the profile the session flies, whether there's a crew, and who the pilot flying is
- **each name's** value, firings, or error
- **the open tool's part:** Run's preview and last result, the cockpit's panels, or an instrument's fields

The slice goes out only when it changed, and at most 20 times a second. With the Black Square Baron 58P profile's 224 names and one misspelled name open, it came to 21,948 bytes, against a budget of 64 KiB for a message (`experiments/areas/profiles/results/2026-11-23-authoring-in-the-sim.txt`).

The other way, `authoring.open` carries the whole built profile in one message. The 58P's was 32,651 bytes on 2026-11-22, so an airliner's with hundreds of entries may pass 64 KiB (unverified). It would still arrive: the core closes a connection only over a message of more than 1 MiB.

While a session is held, the slice also names the folder of the aircraft's package on this PC (when the aircraft has one on disk), so an AI tool can find the aircraft's files. The aircraft's path, as a profile names it, doesn't say where on disk that is. The core serves only programs on this PC, so the folder never reaches the crew.

## When it works

**In a session's flight,** alone or with a crew. Live values, Run, the display picker, and the instrument inspector all wait for one, since outside a session Dual Input loads no profile and none of the cockpit's panels connect to it. The extension doesn't start a session for the author. Hosting one holds their aircraft in place until they click Ready, and would stand in the way of joining a crewmate's.

[Adding the loaded aircraft to a profile](how-does-the-extension-add-an-aircraft-to-a-profile.md) needs only the path and title of the aircraft in the sim, so it works with no session too.

## Several windows and AI tools at once

Each VS Code window and each AI tool gets its own names, its own copy of the open text to run, its own tool, and its own results. The core builds the slice separately for each, so none sees another's. A window runs its unsaved text while an AI tool runs the files on disk, and neither disturbs the other. Two that watch the same name cost the sim one watch.

They share one connection to the sim for each frame's timing and for [checking `O()` paths](how-does-authoring-check-o-paths.md). It opens with the first in a flight and closes with the last. While any is connected, [every cockpit panel stays connected too](../decisions/why-do-all-cockpit-panels-stay-connected-while-authoring.md).

## Keeping the core quick

The core does its work in one loop, one input at a time, and an input should take at most 1ms ([how an input reaches the loop](how-does-an-input-reach-the-cores-loop.md)). Working out what hundreds of names mean takes a good part of that, and it happens at each pause in typing. So `authoring` hands both the names and the built profile to a job outside the loop, and only starts the watches in it. A newer edit replaces a job still running. The boxes keep showing the last names read until the next are ready.

We measured it on 2026-11-28 with two language servers on the 58P's 230 names, on the bench, where the core runs against a stand-in for the sim:

| | Names read in the loop | Names read in a job |
| --- | --- | --- |
| The slowest input in each of 5 runs | 930µs to 1,324µs | 915µs to 941µs |
| Runs with an input over 1ms | 2 | 0 |

The slowest was then the session's own profile loading, which has nothing to do with the extension. Starting the watches took 417µs to 495µs. If that grows in step with the names, a profile of about 465 would pass 1ms (unverified). The runs are in `experiments/areas/profiles/results/2026-11-28-names-in-a-job.txt`.

## In the code

- `src/engines/messages/src/authoring.rs` has the commands and the slice.
- `connection.rs` holds the socket, on a thread of its own, and knows nothing of what goes over it. `sim.rs` beside it decides what to send and turns the slice into what VS Code draws.
- In `authoring`'s `lib.rs`, `ours` refuses another release, `refresh` starts and ends a `Live`, what the core keeps for one language server in a flight, and `slice` builds each one's slice.
- `open` and `load` in `live.rs` start the two jobs, and `read` in `names.rs` is what the names' job runs.
- The bench's `authoring` scenario covers another release, two language servers at once, a core that restarts, and the 58P's budget.

## History

- 2026-11-28: The core read an open's names in its loop, which took that input to 1ms and past it on a large profile. The slice didn't name the aircraft's package folder.
- 2026-11-27: `authoring` served one language server, the last to connect, and any other VS Code window said that another had the sim. With an MCP server for each AI tool, they would have kept taking the sim from each other.
