---
title: Why does a channel declare only its delivery and priority?
about: [architecture/network/channels]
date: 2026-10-16
rests_on: []
---

Because those are the only parts of a channel the network can act on. A channel is one kind of traffic on the connection between two pilots' PCs. Who may send it turns on who is flying, which the network can't see, and a place in the cockpit's order is something only the cockpit stream can keep. So each of those facts goes with the code that knows it, and a channel is a number, a message type, a delivery, and a priority ([the channels](../how-it-works/what-channels-carry-a-session.md)).

The same reasoning took the vector clocks off the heartbeat. A vector clock says which cockpit messages a PC has applied, and the heartbeat is the network's packet that each link carries once a second. The clocks now go on a one-off channel of their own, `cockpit::CLOCKS`, and the heartbeat carries only the exchange that measures how far apart the two PCs' clocks are.

We settled the cockpit's order on 2026-10-14, while mapping the code, and the rest on 2026-10-16, while designing the network's units. It was numbered decision 058 on 2026-12-15.

## Who sends and receives

**Chosen: each send names its receivers, and the handler that receives checks the sender.** A send goes to the whole crew or to one member. The receiving feature's handler gets the sender's pilot ID with each message and drops one from someone who may not send it.

**Over: the channel declares it, and the network checks.** A flight-model sample may come only from "the flying machine", the PC of the pilot flying. Who that is lives in the session crate, which holds the session's state and sits above the network in the code's layers, so the network can't evaluate it. To check, the network would need to know the session's roles.

## A message that keeps the cockpit's order

**Chosen: a kind of message on the cockpit stream.** A feature whose messages must apply in order with the cockpit's, such as a later bus bridge whose message opens a page, registers kinds on the cockpit stream. Each cockpit message then carries one tag, its kind.

**Over: a channel that declares it joins the cockpit's order.** QUIC keeps no order between two streams, so such a channel had to ride the cockpit stream anyway, tagged with its channel beside its kind. Twice tagged, it got nothing from being a channel: the replay after a cut, the catch-up, pacing through a relay, and the drops on a change of control already reached it as a kind.

## The vector clocks

**Chosen: a one-off channel of the cockpit stream's own,** sent once a second.

**Over: the heartbeat.** The heartbeat is the network's, and the network sits below the cockpit stream, so it would carry something only the cockpit stream understands, and reaching it would take a second hook into the network like the session's opener. The cost of the separate channel is up to one more packet a second, about 58 bytes of headers.

A late clock costs little. It only tells the other PC which kept messages it can drop, so a late one keeps them in memory a moment longer. So the clocks go out last of the one-off channels, at priority 10, behind everything that keeps the link up or carries something a pilot sees or hears. If a replay after a cut resends a message the receiver has already applied, the receiver drops it as a copy.

## What it leaves alone

The rest of the first channel design stands: only the cockpit stream is replayed ([why](why-is-the-cockpit-stream-the-only-channel-replayed.md)), the session channel carries the newest value of each key, and every message between PCs is postcard ([why](why-are-messages-between-pcs-packed-with-postcard.md)).

## History

- 2026-10-16: Each channel declared who sends and receives it, and the vector clock that acknowledges cockpit messages rode the heartbeat, as decision 035 and the later decisions on lost links, vector clocks, and the table of roles had it.
- 2026-10-14: Each channel declared whether it joins the cockpit's order, and one that did rode the cockpit stream tagged with its channel, as decision 035 of 2026-10-11 had it.
