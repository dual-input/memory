---
title: Why do programs outside the sim find the core through a port file?
about: [architecture/core/clients]
date: 2026-10-25
rests_on: []
code: [src/apps/core/src/edges/sockets.rs, src/engines/messages/src/clients.rs, src/apps/desktop/src/jobs/core.rs, tools/profile-builder/src/serve/connection.rs, src/apps/mcp-server/src/main.rs]
---

Because the way the sim's pages find the core can't reach them. The core is the Dual Input program on each pilot's PC, and the programs that connect to it, its clients, talk to it over a WebSocket on a port Windows picks. The pages inside the sim learn that port from the core's announcements on the CommBus, the sim's message bus ([how](../how-it-works/how-does-a-page-in-the-sim-find-and-join-the-core.md)). The CommBus reaches only the sim's pages and programs connected to the sim through SimConnect. Our programs outside the sim hold no SimConnect connection, so they read the core's port from `port.json` in its data folder instead ([what's in it](../how-it-works/where-does-the-core-keep-its-files.md#the-port-file)).

We decided this on 2026-10-08, and added the creation time on 2026-10-09.

## Why it names the core by its ID and its creation time

A crashed core leaves its port file behind. Windows may give a process's ID to another process once every handle to the first is closed, so an ID alone could name some other program. The desktop app would then take a core for running when none was, and start none. When we decided this, a starting core also checked the file for a core already running, and so could have found another program and exited. A named mutex does that job now ([one core for each data folder](../how-it-works/where-does-the-core-keep-its-files.md#one-core-for-each-data-folder)). A process's creation time and its ID together name one process. The sim's runs are named the same way.

## Why a file rather than a fixed port

A fixed port could already be taken on a pilot's PC. The core takes a port Windows picks instead, and the file says which. A development core given a data folder of its own also gets a port file of its own, so it runs beside the pilot's core, and a developer can run a whole crew on one PC.

## Who reads it today

- **The desktop app,** which matches the ID and the creation time to find a running core, and starts one when the file names none. Since the EFB app became [Dual Input's one full window](why-is-the-efb-app-dual-inputs-one-full-window.md), the desktop app opens a socket only to send Quit.
- **The profile builder's `serve`,** the language server behind the profile extension, which takes the port alone and tries again every 2s while nothing answers.
- **[The MCP server](../../parts/profile-extension/mcp-server.md),** which lets AI tools use the profile extension's features, through a `serve` of its own.

## History

- 2026-10-25: The desktop app held a socket to the core while its window was open. Decision 052 moved every screen that shows the core's state to the EFB app.
- 2026-10-18: The watcher, a separate program that started with Windows, read the file too, to show the core's CPU and memory beside its own. Decision 050 replaced the watcher with the desktop app, whose figures leave the core out.
- 2026-10-09: The file named the core by its process ID alone. A walk through a session found that a crashed core's file could then name another program.
