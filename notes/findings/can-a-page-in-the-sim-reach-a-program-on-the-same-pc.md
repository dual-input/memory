---
title: Can a page in the sim reach a program on the same PC?
about: [sim/pages]
date: 2026-10-08
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, "iniBuilds A380, version not recorded", "A2A PA-24-250, version not recorded", Node 22.23.1, Electron 43.4.0]
code: [src/engines/page-client/src/sim-env.ts, src/apps/core/src/edges/sockets.rs, src/apps/desktop/src/port.rs, experiments/areas/interface/p06-websocket.mjs, experiments/areas/interface/p13-sim-links.mjs, experiments/areas/interface/p16-client-origin.mjs]
---

Yes. Every page we tried, in the menu and in a flight, opened a WebSocket to a program listening on 127.0.0.1 and got its answer back, and the five we also tried HTTP from got a 200 and showed a page that program served, in a frame. Each page's own code sent `Origin: coui://html_ui`. Sockets in all 16 of a cockpit's panels cost no frame time we could measure. This is how Dual Input's pages reach its core, the Dual Input service on the pilot's PC.

A page here is any screen the sim draws in HTML: the menu, the toolbar, the [EFB](../../parts/sim/efb.md), an [in-game panel](../../parts/sim/in-game-panels.md), or one of a cockpit's instruments ([pages](../../parts/sim/pages.md)). Each test ran as code the probe ran in the page through the sim's inspector, standing in for an add-on's.

## WebSocket, HTTP, and a served page

On 2026-10-05, in the iniBuilds A380 on EGLL runway 27R, probe p06 served a page and a WebSocket on 127.0.0.1:47806, and code in five pages tried three things:

| Page | WebSocket, with the echo back | HTTP request | A hidden frame of the served page, whose own WebSocket connected back |
| --- | --- | --- | --- |
| The EFB's | yes | 200 | yes |
| The toolbar's | yes | 200 | yes |
| Parallel 42's Flow Pro panel | yes | 200 | yes |
| Parallel 42's ChasePlane overlay panel | yes | 200 | yes |
| An A380 cockpit panel, `VCockpit126 - iniFAPa380` | yes | 200 | yes |

All five finished within 0.7s. Our fork of FS Copilot, another shared-cockpit add-on, had already measured that a cockpit page holds a WebSocket to loopback, on MSFS 2024 on 2026-08-30, which is why we expected this.

On 2026-10-08, in the A2A PA-24 parked, probe p13 tried the WebSocket alone in every page the inspector listed: all 14 in the main menu and all 32 in the flight connected and got the echo. Among them were `mainUi`, the menu's page; the toolbar; the EFB; an in-game panel of our own; and the PA-24's 16 cockpit panels. The other pages were the sim's own (`atlas`, `notifications`, `transition`, `Mission Steps`, `Shared variables`), three livery pages, `VLogic`, and Parallel 42's two panels.

## The `Origin` each sends

- **A page's own code** sent `coui://html_ui`, in every page of both probes.
- **A page served from 127.0.0.1, in a frame,** sent its own origin, `http://127.0.0.1:47806`, from its script's WebSocket.
- **The request that loads the frame** sent no `Origin`, while code's own HTTP request sent `coui://html_ui`.
- **Node's and Electron's own WebSocket clients** send none: Node 22.23.1's built-in WebSocket (p15, 2026-10-08), and Electron 43.4.0, whose Node is 24.18.1, run as Node and as its main process (p16, the same day, with no sim).

Any web page in a browser on the same PC can open a socket to 127.0.0.1 too, but it sends its own site's origin. So a program that takes `coui://html_ui` and refuses other origins lets in the sim's pages and keeps out browsers. One that also takes no `Origin` at all lets in programs built on Node or Electron as well.

## What sockets in every cockpit panel cost

p13 opened a socket in each of the PA-24's 16 cockpit panels and timed 10s windows of frames, with nothing of ours, with pollers reading an `L:` variable every 500ms, and with 16 sockets idle, sending a message every 2s, or taking 30 messages a second each:

- **Capped at 30 fps,** every window read 31.0 fps, so the cap hid any cost.
- **Uncapped, at about 83 fps,** the two windows with nothing of ours read 12.25ms and 12.07ms a frame, and every window with ours read 12.00ms to 12.07ms.
- All 11,653 messages the probe sent in that run arrived and parsed, as did 12,364 in the capped run.

Nobody has tried an aircraft with many more cockpit panels than the PA-24's 16.

## What Dual Input does with it

Every page of ours learns the core's port from the core's announcement on the CommBus, then opens a WebSocket to `ws://127.0.0.1` on that port (`simEnv` in `src/engines/page-client/src/sim-env.ts`). Which pages hear the announcement is [a finding of its own](which-of-the-sims-pages-hear-the-commbus.md).

The core closes a socket whose `Origin` is there and isn't `coui://html_ui` before it reads anything from it, and takes one with none, since the tray app's Rust side sends none (`SIM_ORIGIN` in `src/apps/core/src/edges/sockets.rs`). The tray app's own port takes only `coui://html_ui` ([why the EFB app talks to the tray app directly](../decisions/why-does-the-efb-app-talk-to-the-tray-app-directly.md)). A socket can outlive its page, so the core can't wait for one to close ([does a page's WebSocket close when the page goes?](does-a-pages-websocket-close-when-the-page-goes.md)).

## Where to check

The probes are `experiments/areas/interface/p06-websocket.mjs`, `p13-sim-links.mjs`, `p15-links-coverage.mjs`, and `p16-client-origin.mjs`. Their results are in `experiments/areas/interface/results/`: `p06-websocket-2026-10-05-19-17-38.txt`, which logs each request with its origin; `p13-sim-links-2026-10-08-13-39-22.txt`, with the menu and the capped frame times; `p13-sim-links-2026-10-08-13-54-50.txt`, with the uncapped ones; and `p16-client-origin-2026-10-08-15-13-38.txt`.
