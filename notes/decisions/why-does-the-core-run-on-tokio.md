---
title: Why does the core run on tokio?
about: [architecture/core]
date: 2026-10-15
rests_on: []
code: [src/apps/core/src/run.rs, src/apps/core/Cargo.toml]
---

Because the core holds many connections at once, and tokio, an async runtime for Rust, runs them all on a few threads. Async code waits on many sockets without a thread for each, and tokio was the runtime the desktop app's framework already stood on.

On tokio run the core's sockets and its other waiting work:

- the WebSocket server, which every app and cockpit panel on the pilot's PC connects to ([clients](../../parts/architecture/core/clients.md))
- the transport, through iroh, which links the crew's PCs ([the network](../../parts/architecture/network.md))
- fetches over HTTPS
- the pipe to the core helper ([the helper](../../parts/architecture/core/helper.md))
- jobs, such as reading and writing files, on tokio's blocking pool

The runtime has two worker threads, and its blocking pool at most four.

What doesn't run on it is the loop, the one thread where all of the core's decisions are made ([why one loop](why-does-the-core-run-everything-on-one-loop.md)). Its handlers never wait, so they have nothing to give an async runtime. Nor do the loop's timers, which wait on a thread of their own ([why](why-do-the-cores-timers-run-on-a-thread-of-their-own.md)). Each piece on tokio pushes what it hears into the loop's queue, and carries out what the loop puts out.

We decided this on 2026-10-09, while choosing Dual Input's frameworks, as decision 027.

## What it was chosen over

**Blocking code,** which would hold one thread for each connection. The core holds about 20 cockpit panels' sockets in a session, beside the desktop app's, the crew's links, and its fetches.

**Why tokio, of the async runtimes:**

- Tauri, the framework of Dual Input's desktop app, runs on it: "Tauri uses tokio Runtime to initialize code" ([tauri::async_runtime](https://docs.rs/tauri/latest/tauri/async_runtime/index.html), tauri 2.12.2, as of 2026-10-09).
- The desktop app's Rust side had reached a WebSocket server through tokio-tungstenite 0.30.0, which runs on tokio (measured on our development machine, 2026-10-08).

The record compared no other async runtime. Which WebSocket library the core serves its clients with was left to the core's own design, and is in [clients](../../parts/architecture/core/clients.md).

## History

- 2026-10-15: tokio ran the loop's timers too, which then moved to a thread of their own, since tokio's sleep woke up to 16.9ms late on Windows ([why](why-do-the-cores-timers-run-on-a-thread-of-their-own.md)). And the core was to be able to listen for clients beyond the PC, off by default, until we decided not to build that ([why nothing reaches the core from beyond the PC](why-does-nothing-reach-the-core-from-beyond-the-pc.md)). Both changes are decision 066.
