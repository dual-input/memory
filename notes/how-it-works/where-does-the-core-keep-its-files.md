---
title: Where does the core keep its files?
about: [architecture/core]
date: 2026-11-28
code: [src/apps/core/src/data_folder.rs, src/apps/core/src/edges/sockets.rs, src/apps/core/src/edges/jobs.rs, src/engines/messages/src/clients.rs, src/apps/desktop/src/jobs/core.rs]
---

In its data folder, `%APPDATA%\DualInput\`. The core is the Dual Input program on each pilot's PC. Its data folder is outside the folder the installer writes to, `%LOCALAPPDATA%\DualInput\`, whose contents an uninstall deletes. An uninstall deletes the data folder too, through the desktop app's uninstall hook (`uninstalling` in `src/apps/desktop/src/jobs.rs`).

## What's in it

| File | Holds | Written by |
| --- | --- | --- |
| `settings.json` | The pilot's settings, every key the core keeps | The clients crate, whole, each time a setting changes ([how clients talk to the core](how-does-a-client-talk-to-the-core.md)) |
| `session.json` | The session file | The session crate |
| `port.json` | The port file, [below](#the-port-file) | The WebSocket server, once it listens |
| `profiles\` | The profile cache: `index.json`, `index.etag`, and each bundle as `bundles\<hash>.yaml` | The profile loader |
| `recordings\` | A folder for each run of the core, named by its start in UTC, such as `2026-10-20_14-02-11`, holding `inputs.zst`, the recording, and `log.txt`, the run's log | The recording's writer and the log's writer ([what a recording holds](what-does-a-recording-hold.md)) |

The session file exists only while the pilot is in a session. It holds what a restarted core needs to come back to that session, including the session's endpoint key. [The session file](how-does-a-session-start-and-end.md#the-session-file) says what's in it.

The core reads `settings.json`, `session.json`, and the cache's index and ETag as it starts, and their bytes go into its first input ([how the core starts](how-does-the-core-start-and-exit.md)). Each file a unit writes goes through a job, which writes a file beside it and renames that over it, so a crash halfway leaves the old file whole. A replay of a run writes its own log in a `replay\` folder inside that run's folder. A bench build of the core also writes `bench-port`, the port of the bench's own socket, and its load test's `bench-load.bin`.

Two other programs keep folders here too: the desktop app keeps its log and figures in `app\`, and [the MCP server](how-is-the-mcp-server-set-up.md), which lets AI tools use the profile extension's features, runs from `mcp\<release>\`.

## One core for each data folder

As it starts, the core takes a named mutex, a lock that Windows holds for one process. A core that finds the mutex already held exits, so two cores started at once for one folder can't both run. Windows releases the mutex however the process ends, a crash included. The mutex is named `Local\DualInput-core-` followed by the first 16 bytes, in hex, of the folder's full path, lowercased and hashed with SHA-256, since a mutex's name can't hold a `\` and stops at 260 characters (`lock` in `src/apps/core/src/data_folder.rs`).

A development core can be given a data folder of its own, `dualinput-core --data <folder>`, and runs beside the pilot's own core. A developer can then run a whole crew on one PC. The bench's tools in `tools/bench/` and the sim's tools in `tools/sim/` start every core that way, and a desktop app started with `--data` passes its folder on to the cores it starts.

## The port file

`port.json` tells the programs outside the sim where the core is ([why a file](../decisions/why-do-programs-outside-the-sim-find-the-core-through-a-port-file.md)). It's `PortFile` in `src/engines/messages/src/clients.rs`:

- **`port`:** the WebSocket server's port on 127.0.0.1, which Windows picks.
- **`process`:** the core's process ID.
- **`created`:** its process's creation time, the `FILETIME` that `GetProcessTimes` gives, in 100ns steps since 1601.

The core writes it through a file beside it renamed over it, so nothing reads half of one, and deletes it as it exits. A crashed core leaves it behind.

Who reads it today:

- **The desktop app** (`src/apps/desktop/src/jobs/core.rs`). To find a core it didn't start, it matches both the ID and the creation time against a running process, and starts a core when the file names none. To send Quit, it takes only the port.
- **The profile builder's `serve`,** the language server behind the profile extension, and through its own `serve`, **the MCP server.** They take only the port. A stale file names a port nothing answers on, or another program's port whose WebSocket handshake fails, so `serve` tries again every 2s (`tools/profile-builder/src/serve/connection.rs`).
- **Our tools in `tools/sim/` and `tools/bench/`,** each on a data folder of its own. They take the port, and the bench's desktop app tests (`tools/bench/desktop.ts`) also take the process ID alone, to end the core the app started once a test is done.

So the desktop app is the one reader that checks the file names a running core, because it's the one that acts on a core being gone.
