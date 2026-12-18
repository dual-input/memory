---
title: How do the pilots' PCs connect?
about: [architecture/network]
date: 2026-11-20
code: [src/engines/transport/, src/platform/network/]
---

Every pair of pilots in a session has one connection between their PCs, made and kept by iroh 1.3, a Rust library for connecting devices. The connection runs straight between the two homes when iroh can get through both pilots' routers, and through [our relay](../../parts/architecture/network/relay.md) when it can't. Everything a session sends goes over it, from a flipped switch to the aircraft's position and ATC audio.

The connection runs between the two pilots' cores, the Dual Input program on each PC. Each core sends each message straight to each other core. Nothing passes through the PC of the pilot flying (the PF, whose sim flies the aircraft that the others follow). A v1 session has two pilots and one connection. A larger crew later would add one connection for each pair.

## Endpoints

Each core runs one iroh endpoint, and the connection is QUIC, the protocol under HTTP/3, between two endpoints. An endpoint's ID is the public half of its key, and other endpoints dial it by that ID. A core never tracks the other's network address. It dials by endpoint ID through the relays in the session's list, and iroh works out the rest.

To find each other, the cores need the crew's endpoint IDs. A joining pilot types an invite code, and [the backend](../../parts/architecture/network/backend.md) turns it into those IDs. After that, no running session waits on the backend.

## Direct or through the relay

iroh finds the direct path itself:

- It punches holes through both home routers inside QUIC itself. This works when each router keeps one public port for every destination.
- It asks the router to open a port through UPnP, NAT-PMP, and PCP, the three ways a program can ask a home router for one.
- It prefers IPv6 when both ends have it.

Connections opened in about one round trip to the relay, which fits one that starts through the relay (inference), and moved to the direct path once one worked. In our tests across home networks, both friends' PCs reached ours directly in 10 of 10 tries ([how often two home PCs connect directly](../findings/how-often-do-two-home-pcs-connect-directly.md)).

A connection can hold several paths, but iroh sends on one at a time, so Dual Input sends no copies over a second path while the first is in doubt.

The core builds its endpoint from iroh's `presets::Minimal`, with `RelayMode::Custom` and the session's relay list. iroh's other preset, `presets::N0`, would publish each pilot's endpoint ID and home relay to n0's DNS for the whole session. n0 is the company that makes iroh.

## The path timers

The transport sets iroh's path idle timeout to 2s and its path keep-alive to 0.67s, a third of the timeout (`PATH_IDLE` and `PATH_KEEP_ALIVE` in `src/engines/transport/src/lib.rs`).

- **When a direct path dies**, iroh keeps sending on it for 2s, so nothing arrives, then moves the connection to the relay path. The keep-alive keeps that path open ([how fast the move takes](../findings/how-fast-does-a-connection-move-to-the-relay-when-its-direct-path-dies.md)).
- **The keep-alive also holds each router's port open.** One friend's router forgot an idle port within 30s.
- **iroh punches again every 60s**, or at once on what it counts as a major network change. So a connection that fell back to the relay is direct again within about a minute of the direct path working.
- **A 2s stall on a direct path** trips the timeout too, so it can cost up to a minute on the relay, until the next punch (inference, since no test PC saw such a stall).

Through the relay, everything shares one TCP connection, so a lost packet holds back everything behind it until TCP resends it ([how late packets run through the relay](../findings/how-late-do-packets-run-through-the-relay-on-a-lossy-connection.md)).

## What the connection carries

- **[Channels](../../parts/architecture/network/channels.md)** split it: QUIC streams for what must arrive in order, and one-off packets, sent once and never resent, for things the next message replaces.
- **Each core keeps what it knows about a sender by that pilot's ID and restart count, never by connection.** That covers message numbers, what it applied, the sender's clock offset, and where a replay stands. So a new connection after a cut picks up where the old one left off. In v1 every message arrives straight from its sender, so the sender names itself once, in its first message on a connection.

## Encryption

QUIC encrypts every packet with TLS 1.3 and has no mode that doesn't, so Dual Input builds nothing for encryption. iroh's handshake checks the accepting core's key against the endpoint ID that was dialed, and has the dialing core sign with its own key, so each side knows the other's endpoint ID.

Every packet carries about 58 bytes before any message. QUIC's own header and frames, the encryption's tag among them, take about 30 of them, and IPv4 and UDP take the other 28.

## More on the connection

- [When a link counts as lost, and how it comes back](when-does-a-link-count-as-lost-and-how-does-it-come-back.md)
- [Which connection stays when both PCs dial at once](which-connection-stays-when-both-pcs-dial-at-once.md)
- [How a core tells a pilot who left from a lost link](how-does-a-core-tell-a-pilot-who-left-from-a-lost-link.md)
- [Why Dual Input connects through iroh](../decisions/why-does-dual-input-connect-through-iroh.md)

## In the code

- `src/engines/transport/` runs iroh: `build` in `lib.rs` sets up the endpoint, and `dial` dials through every relay in the list.
- `src/platform/network/` decides everything else on the core's loop: each link's state, every dial and close, and what goes out on which channel.
