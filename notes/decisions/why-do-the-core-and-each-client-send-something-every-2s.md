---
title: Why do the core and each client send something every 2s?
about: [architecture/core/clients]
date: 2026-10-15
rests_on: []
code: [src/platform/clients/src/lib.rs, src/engines/page-client/src/page-client.ts]
---

Because a message is the only sign that the other end is still there: a socket can stay open long after the program behind it has gone or stopped. The core is the Dual Input program on each pilot's PC, and its clients, such as the EFB app and every cockpit panel, each hold a WebSocket to it. Each client and the core send something at least every 2s, and only the core closes a socket that has been quiet for 8s ([how it works](../how-it-works/how-does-a-client-talk-to-the-core.md#something-every-2s-and-who-closes)).

We decided on the clients' message every 2s and the core's close after 8s on 2026-10-08 (decision 010), and on the core's own message and the rule that only the core closes on 2026-10-15 (decision 055).

## Why a message rather than the socket's close

Neither of the two ways a client goes away closes its socket:

- **A page's socket doesn't close when the page goes away.** On MSFS 2024 on 2026-10-08, a cockpit panel's socket was still open 23s after the panel reloaded, when the run ended, and all 16 of the A2A PA-24's cockpit panels' sockets were still open after the pilot left the flight, as the sim's inspector stopped listing the panels (interface log, 2026-10-08, "A page's WebSocket stays open after the page is gone").
- **A suspended process holds its sockets open and answers nothing** (documented in the FS Copilot fork, `record/pointer-forwarding/docs/14-test-bench.md`, "Outages are made by suspending a process"). FS Copilot is another developer's shared-cockpit app, whose fork we worked on before Dual Input.

A message every 2s covers both. The 8s are FS Copilot's: its panels gave up on their app 8s to 10s after its last 2s renewal (FS Copilot fork, `FsCopilot.Bridge/PackageSources/HTML_UI/FsCopilot/pointer.js`, `STATE_DEADMAN_MS` and its 2s watchdog).

## Why the core sends too

With only the clients sending, a page heard nothing from the core between the core's own messages, so it couldn't tell a hung core from a quiet one. A cockpit panel needs to: a lock a panel module puts over a display, to keep the pilot's presses off it while another pilot's gesture plays there, has to go when the core hangs, or the pilot is locked out of that display for as long as the hang lasts.

## Why only the core closes

A page that closed its socket on the core's silence would stop its panel's modules and drop their locks through a hang, and load them again once the core came back. Instead a page that sees the core go quiet turns its visible locks into a warning that blocks nothing, and keeps its socket for the core's return. Either side closing was the option we turned down.

## What it costs

Sockets in each of the PA-24's 16 cockpit panels, each renewed every 2s, cost no frame time we could measure: uncapped, at about 83 fps, frames took 12.00ms to 12.07ms with them, against 12.07ms and 12.25ms with nothing of ours (measured on MSFS 2024 on 2026-10-08; interface log, 2026-10-08, "Every page we use reaches the core by WebSocket and by the CommBus"). The core's own `alive` to the Black Square Baron's 20 cockpit panels comes to about 10 messages a second.

The core helper, the program the core starts for keys, buttons, and sound, is different: it sends no such message, and the core starts it again only when it exits ([why](why-is-the-core-helper-started-again-only-when-it-exits.md)).

## History

- 2026-10-15: Only the clients sent, every 2s, so a client couldn't see a core that hung.
