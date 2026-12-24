---
title: Why does every link between our programs end at the core?
about: [architecture/core]
date: 2026-11-01
rests_on: []
code: [src/apps/desktop/src/port.rs, src/apps/desktop/src/jobs/updates.rs, src/platform/efb-shell/src/desktop-link.ts, src/apps/mcp-server/src/serve.rs]
---

So that one place sees every link, and one program owns the session. The core is the Dual Input program on each pilot's PC, and no two of our programs talk to each other directly: each talks to the core, which passes on what another needs. The EFB app, the banner, a cockpit panel, the desktop app, and the core helper each hold a link to the core, and none to each other but the ones [below](#the-links-that-dont-end-at-the-core), and the crew's PCs reach each other core to core ([the network](../../parts/architecture/network.md)). So the core logs every connection, first message, and close, and its [recording](../../parts/architecture/recording.md) keeps them, so a bug report shows which program stopped and when.

A click on a notification in the banner, for one, opens the EFB onto our app by way of the core, and each of v1's features needs only links like it.

The sim gives our pages two ways to reach each other: the CommBus, its message bus between modules, panel JavaScript, and SimConnect programs, and `L:` variables, which a flight's pages and modules can read and write, though the main menu's page can't read one. Apart from the announcements by which the sim's pages find the core and learn whether a session runs ([how](../how-it-works/how-does-a-page-in-the-sim-find-and-join-the-core.md)), the core uses them only to reach the aircraft's state. How it reaches the sim and our WASM module, the code of ours inside the sim, moves from the old record later.

We decided this on 2026-10-08, as decision 008.

## What it was chosen over

**Letting our programs use the paths the sim gives them,** such as the banner raising an `L:` variable for the EFB app, or a panel calling our WASM module over the CommBus. One probe did the first: a click on a notification in our panel raised an `L:` variable, which a stand-in for our EFB app polled every 200ms to open the EFB (measured on MSFS 2024, 2026-10-04). Each such link is one the core doesn't see, so no one place would log every link, and the session would have more than one owner.

## What it costs

A panel's action meant for our WASM module takes a WebSocket to the core, and then a data slot from the core to the module, where a CommBus call would go straight there. Nothing in v1 needs it faster. The decision leaves out a direct link a later feature might need for speed.

## The links that don't end at the core

- **The desktop app's to the server it updates from.** The desktop app, the tray program that runs from the pilot's login, checks for and downloads Dual Input's releases from GitHub, through Velopack (`src/apps/desktop/src/jobs/updates.rs`).
- **The EFB app's to the desktop app,** which decision 053 adds. The EFB app connects to a fixed port of the desktop app's on 127.0.0.1 for what the core can't carry: an update's progress, the firewall rule, and starting with Windows, since the desktop app keeps a core running only while the sim runs or a session is held, so the core may not be there (`src/apps/desktop/src/port.rs`, `src/platform/efb-shell/src/desktop-link.ts`). [Why the EFB app talks to the tray app directly](why-does-the-efb-app-talk-to-the-tray-app-directly.md) says how that link works.
- **The profile tools' links to the profile builder's `serve`.** The profile extension and [the MCP server](../../parts/profile-extension/mcp-server.md) each start `serve`, the profile builder's language server, and talk to it directly over the Language Server Protocol on its standard input and output (`src/apps/mcp-server/src/serve.rs`); `serve` holds the socket to the core for them ([the profile extension](../../parts/profile-extension.md)). These are an author's tools, and no pilot's flight runs them.

## History

- 2026-11-01: The update link was the only one that didn't end at the core. In the apps' design, between 2026-10-25 and 2026-11-01, decision 052 made the EFB app Dual Input's one full window, where a pilot binds a key, picks a device, and changes a setting, and decision 053 gave it its link to the desktop app for the update and the firewall.
- 2026-10-18: The update link was the watcher's, a small program beside the desktop app that started with Windows. Decision 050 gave the watcher's jobs to the desktop app.
