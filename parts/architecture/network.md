---
name: Network
also: [networking, connection, link, iroh, QUIC, hole punching, direct connection, between machines, transport]
date: 2026-12-18
code: [src/platform/network/, src/engines/transport/]
---

The network is how the crew's PCs reach each other. Every pair of pilots' PCs in a session holds one connection, which runs straight between their homes when their routers let it through, and through a relay of ours when they don't. It carries everything a session sends, from a flipped switch to the aircraft's position and ATC audio.

It's built on iroh, a library that finds a direct way between two PCs and falls back to a relay. A backend of ours hands out invite codes and tells a joining PC how to reach the crew, and no session waits on it after that.

[How does Dual Input get its firewall rule?](../../notes/how-it-works/how-does-dual-input-get-its-firewall-rule.md) says what lets another pilot's PC in.

## Its parts

- [Channels](network/channels.md): the kinds of traffic on a connection, and how each one travels.
- [The relay](network/relay.md): the server that carries a connection when two PCs can't connect directly.
- [The backend](network/backend.md): the server that turns an invite code into a crew to dial.
