---
title: Why does nothing reach the core from beyond the PC?
about: [architecture/core/clients]
date: 2026-10-15
rests_on: []
code: [src/apps/core/src/edges/sockets.rs]
---

Because nothing in v1 would use a way in from beyond the PC, so the core's WebSocket server listens on 127.0.0.1 alone, with no setting to open it further. The core is the Dual Input program on each pilot's PC, and every app and cockpit panel of ours reaches it over a WebSocket on that PC ([how](../how-it-works/how-does-a-client-talk-to-the-core.md)). Another device on the pilot's home network, such as a tablet showing a page in its browser, can't reach it at all (`start` in `src/apps/core/src/edges/sockets.rs` binds `Ipv4Addr::LOCALHOST`).

That leaves room for such a client later. The client protocol takes nothing about a client from its address: what a client is comes from its `hello`, and its `Origin` is checked on the opening request ([the check](why-does-the-core-accept-a-websocket-only-with-the-sims-origin-or-none.md)). So a client beyond the PC is one more client, once its own design adds a listener and a way in. That design decides how its page is served, what `Origin` it sends, and how a token lets it in, such as one the pilot reads from a QR code on their PC.

We decided this on 2026-10-15, as the core's clients were designed, and it was numbered in decision 066.

## What it was chosen over

**Building the listener in v1, off by default.** No v1 client could use it or test it, and the tablet's design, which decides how it's let in, comes after v1. A listener built before that design would be built blind.

## History

- 2026-10-15: v1 was to build a listener beyond the PC, off by default, for a tablet in a browser across the home network, while the core listened on 127.0.0.1. Decision 027 had the core able to listen beyond the PC, and so did the product's room for later. Designing the core's clients found that nothing in v1 could use or test it ([why the core runs on tokio](why-does-the-core-run-on-tokio.md) keeps the rest of decision 027).
