---
title: Why does the core accept a WebSocket only with the sim's Origin or none?
about: [architecture/core/clients]
date: 2026-10-15
rests_on: []
code: [src/apps/core/src/edges/sockets.rs, src/apps/desktop/src/jobs/core.rs, tools/profile-builder/src/serve/connection.rs]
---

Because any page in a browser on the PC can open a WebSocket to 127.0.0.1, so without a check, a web page the pilot happens to have open could join them to a stranger's session or take control of their aircraft. The core is the Dual Input program on each pilot's PC, and every app and cockpit panel of ours reaches it over a WebSocket on 127.0.0.1 ([how a client talks to it](../how-it-works/how-does-a-client-talk-to-the-core.md)). A WebSocket's opening request carries an `Origin` header, which says where the code that opened it came from, and that header is what tells our clients apart from a stranger's page:

- **The sim's pages send `coui://html_ui`.** Every page we use did, all 14 in the main menu and all 32 in the A2A PA-24's flight (measured on MSFS 2024, 2026-10-08). No other aircraft's pages were tried.
- **A browser's tab sends its own site's,** such as `https://example.com`.
- **A program that isn't a browser may send none,** as RFC 6455, the WebSocket standard, allows ([section 4.1](https://www.rfc-editor.org/rfc/rfc6455#section-4.1)).

So the core accepts `coui://html_ui` or no `Origin` at all, and refuses every other. Our two programs outside the sim connect with tokio-websockets' client, which adds no `Origin`: the desktop app, the tray program that runs from the pilot's login, from its Rust side (`src/apps/desktop/src/jobs/core.rs`), and the profile builder's `serve`, the language server behind the profile extension (`tools/profile-builder/src/serve/connection.rs`).

We decided this on 2026-10-08, and where the check runs on 2026-10-15, as the core's WebSocket server was designed.

## How it's done

The core serves its clients with tokio-websockets ([why that library](why-does-the-core-serve-its-clients-with-tokio-websockets.md)), whose `ServerBuilder::accept` finishes the handshake, writing the upgrade, before it hands back the request. So the edge, the part of the core that does its I/O, reads `Origin` from that request at once, and closes a socket with any other `Origin` with code 1008, `POLICY_VIOLATION`, before reading anything from it (`serve` in `src/apps/core/src/edges/sockets.rs`). Only after the check does the socket get an ID and its opening reach the loop, the one thread where the core decides everything, so nothing a refused page sent reaches it. The core logs each refusal with the `Origin` it carried.

## What it was chosen over

- **Any `Origin`,** as FS Copilot's app takes, another developer's shared-cockpit app, whose fork we worked on before Dual Input. Any tab on the PC can then open a socket to it.
- **Relying on the browser** to keep its pages off 127.0.0.1. Chrome may ask the pilot first, which we never checked.
- **Only `coui://html_ui`.** That refuses our own desktop app, whose pages sent `http://tauri.localhost`, as RFC 6455 has a browser send, and whose Rust side sends none (measured with Tauri 2 on our development machine, 2026-10-08). The desktop app's pages don't connect to the core today: the EFB app is [Dual Input's one full window](why-is-the-efb-app-dual-inputs-one-full-window.md), where a pilot binds a key, picks a device, and changes a setting.

## What it leaves out

- **A web page the pilot wants to connect,** such as a tablet's in a browser. A one-time approval or a token could let one in later, and that client's own design decides how ([why nothing reaches the core from beyond the PC](why-does-nothing-reach-the-core-from-beyond-the-pc.md)).
- **A program on the PC,** which can send any `Origin` it likes. The check keeps out web pages, not programs, and a program running on the pilot's PC could do worse anyway.

The desktop app runs a WebSocket port of its own, which the EFB app connects to for what the core can't carry, such as the update's state. It's stricter: only the EFB app has any reason to reach it, so it refuses a socket with no `Origin` too (`src/apps/desktop/src/port.rs`). [Why the EFB app talks to the tray app directly](why-does-the-efb-app-talk-to-the-tray-app-directly.md) has that link.
