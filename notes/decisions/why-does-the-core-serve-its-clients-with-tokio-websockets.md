---
title: Why does the core serve its clients with tokio-websockets?
about: [architecture/core/clients]
date: 2026-10-15
rests_on: []
code: [src/apps/core/Cargo.toml, src/apps/core/src/edges/sockets.rs]
---

Because iroh already brings tokio-websockets into the core, so serving the clients with it keeps the core at one WebSocket implementation. The core is the Dual Input program on each pilot's PC, and its clients, every app and cockpit panel of ours on that PC, reach it over WebSockets ([how](../how-it-works/how-does-a-client-talk-to-the-core.md)). iroh is the library the core's links to the crew's PCs run on ([why iroh](why-does-dual-input-connect-through-iroh.md)), and its relay crate, iroh-relay, depends on tokio-websockets. Turning on tokio-websockets' `server` feature, which iroh-relay leaves off, adds no crate, since what it needs, `base64`, `http`, `httparse`, and tokio's `io-util`, the `client` side iroh uses needs too. tokio-tungstenite, the other library we weighed, would have added three crates, `tokio-tungstenite`, `tungstenite`, and `sha1`, and a second WebSocket implementation beside iroh's.

We decided this on 2026-10-15, as the core's WebSocket server was designed.

## How we know

`experiments/areas/core/p02-websocket-crates.mjs` ran `cargo tree` on two empty programs, one with each library, and read our network probes' lockfiles (results in `experiments/areas/core/results/p02-websocket-crates-2026-10-15-20-09-12.txt`):

- In every probe that builds iroh 1.3, iroh-relay 1.3.0 depended on tokio-websockets 0.13.3, and no crate brought tungstenite.
- Alone with tokio 1.53.2's `net`, tokio-tungstenite brought 38 crates and tokio-websockets 23, tokio's own counted in both.

The three crates tokio-tungstenite would add come from comparing that list with the lockfile of `two-cores`, one of those network probes, since iroh brings the rest.

## What we gave up

**Refusing a connection during the handshake.** tungstenite's callback, `Callback::on_request`, can refuse one before the upgrade is written, and tokio-websockets' `ServerBuilder::accept` can't: it writes the upgrade before it hands back the request. Its `serve` would let us do the handshake ourselves, which we didn't need. Refusing that early isn't a priority, since the edge closes a socket with the wrong `Origin` the moment `accept` returns, and no message from it reaches the core either way ([the check](why-does-the-core-accept-a-websocket-only-with-the-sims-origin-or-none.md)).

**The more widely run crate.** 3,512 crates depend on tokio-tungstenite, against 34 on tokio-websockets, and its first release came nearly six years earlier, on 2017-03-17 against 2022-12-06 (crates.io, as of 2026-10-15). Among its dependents are axum's WebSocket support, poem, and warp, and among tokio-websockets' most downloaded are async-nats, twilight-gateway, and iroh-relay. That says how widely each is run, not which is better made, and that the head start and those frameworks account for the gap is our inference. tokio-websockets "passes the Autobahn test suite without relaxations by default", Autobahn being the standard conformance suite for WebSockets ([tokio-websockets](https://github.com/Gelbpunkt/tokio-websockets), as of 2026-10-15).

## Its limits

tokio-websockets' `Limits` cap a message at 64 MiB by default. tungstenite's `WebSocketConfig` has the same 64 MiB for a message, and 16 MiB for a frame, by its documentation, which the record never read. The core's edge sets 1 MiB in place of the default (`LIMIT` in `src/apps/core/src/edges/sockets.rs`), sixteen times a message's budget of 64 KiB, so a message over budget still arrives and the bench catches it, while a runaway closes the socket.

## Versions today

As of 2026-12-18, the core asks for tokio-websockets 0.13.3 with the `server` and `sha1_smol` features and no others (`src/apps/core/Cargo.toml`), and the transport pins iroh and iroh-relay at exactly 1.3.0 (`src/engines/transport/Cargo.toml`; [why pinned](why-are-irohs-versions-pinned-exactly.md)), the version that brought tokio-websockets 0.13.3 in the first place. The desktop app and the profile builder's `serve` speak to the core through tokio-websockets 0.13.3's client too, so both ends of every socket to the core that our Rust opens are the one implementation.
