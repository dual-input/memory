---
name: Channels
also: [heartbeat, one-off packet, datagram, stream, delivery, priority, postcard]
date: 2026-12-18
code: [src/engines/messages/src/net.rs]
---

A channel is one kind of traffic on the connection between two pilots' PCs, such as the cockpit's changes, the aircraft's position, or [ATC audio](../../atc-audio.md). Each says how its messages travel: all of them, in order, resent until they arrive, or each sent once, where the next message makes a lost one not matter.

Channels are part of the [network](../network.md). The one that carries the cockpit's changes, the cockpit stream, is part of [Sync](../../sync/cockpit-stream.md).
