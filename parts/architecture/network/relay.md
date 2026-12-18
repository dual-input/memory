---
name: Relay
also: [relay server, iroh-relay, relay token, fra.relay.dualinput.app, droplet, DigitalOcean]
date: 2026-12-18
code: [src/relays/]
---

The relay is a server of ours that carries a session's traffic when two pilots' PCs can't connect directly. It runs iroh-relay, the relay server that comes with iroh, as it is, and admits only Dual Input.

We run one, in Frankfurt, at `fra.relay.dualinput.app`. It's part of the [network](../network.md).
