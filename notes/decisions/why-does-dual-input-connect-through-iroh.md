---
title: Why does Dual Input connect through iroh?
about: [architecture/network]
date: 2026-10-11
rests_on: [how-often-do-two-home-pcs-connect-directly, how-late-do-packets-run-through-the-relay-on-a-lossy-connection, how-fast-does-a-connection-move-to-the-relay-when-its-direct-path-dies]
---

Because iroh 1.3, used as it is, finds a direct path between two home PCs, opens router ports, and falls back to a relay, with no code of ours in between. Every other option meant writing thousands of lines of that ourselves or giving something up. [How the pilots' PCs connect](../how-it-works/how-do-the-pilots-pcs-connect.md) describes the result.

We chose it on 2026-10-11, after research on 2026-10-10 put it in the lead on two conditions, and measurements across home networks the same day showed it met them.

## What we needed

- **Two kinds of delivery:** a stream that resends what must arrive, and packets sent once for what the next message replaces, such as the aircraft's position and ATC audio.
- **A direct path for most pilots.** No source measured home simmers. Research on other populations put the share of pilot pairs that can't connect directly between 5% and 31%, so a relay is needed but shouldn't carry everyone.
- **Hole punching we don't write.** How often it works depends on odd behavior in home routers we can't reproduce, and every pair it fails ends up on the relay.
- **Encryption wasn't a need,** since nothing a session carries is sensitive, so a transport that encrypts anyway was judged only on the bytes it adds.

## What it was chosen over

| Option | Why it fell |
| --- | --- |
| iroh with TURN plugged in, through its `unstable-custom-transports` feature | We'd still need an iroh relay of ours, and iroh would still switch paths only on its idle timer. The API has no stability promise, and it broke in 1.1.0 |
| ICE through `is`, with TURN and quinn | About 2,500 to 4,000 lines of glue and a test harness, by one research agent's estimate. Cloudflare's TURN, the relay it would use, has a limit described below. This was the fallback if iroh failed a condition |
| WebRTC through str0m | Its SCTP layer, which WebRTC's data channels run on, serves channels from two first-in-first-out queues with no priority between them. It adds about 65 bytes a packet with DTLS 1.2, against about 30 for QUIC, and leaves TURN to the caller |
| WebRTC through webrtc-rs | Open bugs in its TURN client, and an architecture about 10 weeks old with one main author |
| Valve's GameNetworkingSockets | Its Rust binding has no peer-to-peer in its safe API, and builds C++ and protobuf inside the Rust build |
| rust-libp2p | No one-off packets or stream priorities, and its relay is capped by default at 2 minutes and 128 KiB |
| quinn with our own hole punching | The router edge cases above |
| No hole punching | Too many pairs would relay |
| A UDP protocol of our own | We'd build all of it |

The research's sources and the agents' reads are condensed in `experiments/areas/network/results/2026-10-10-transport-research-digest.txt`, and the full reports sit in `2026-10-10-transport-research-reports/` beside it.

### Cloudflare's TURN limit

A Cloudflare TURN allocation, the public address a client gets on the relay, exchanges data with only 10 peer addresses over its life. It silently drops everything to and from an 11th. The only sign is a `400` with an empty reason when binding a channel to it. Sending first, binding first, refreshing the allocation, and letting a permission lapse all leave the count where it is. Only a new allocation starts again at zero.

ICE spends one of those slots on each remote address it checks from the relay, and a peer that reconnects from a new port spends another. We measured this with p01 on 2026-10-10: of 15 peers sending to one allocation, the first 10 got everything through and the last 5 got nothing (`experiments/areas/network/results/p01-turn-peer-cap-2026-10-10-08-34-08.txt` and the runs beside it).

## The two conditions

The research put iroh in the lead only if two things held, which nobody had measured:

1. **Its move to the relay when a direct path dies silently must be fast enough.** iroh sends on one path at a time, so it can't send copies over the relay while a direct path is in doubt. By default it waits out a 15s path idle timeout first.
2. **Its relay's stalls mustn't show.** The relay carries everything over one TCP connection, so a lost packet holds back every channel until TCP resends it.

Once p03 had measured both across real home networks, the person who runs the project set the pass lines:

- **A 2s path idle timeout is acceptable,** with the keep-alive below it. So is the return to a direct path up to 60s after it works again. At 2s, the connection moved to the relay 2.0s after the direct path died, every time ([how fast the move takes](../findings/how-fast-does-a-connection-move-to-the-relay-when-its-direct-path-dies.md)).
- **A relay over TCP is acceptable for v1, with an adaptive buffer for ATC audio.** The 300ms line for ATC still stands: in a busy moment, a pilot knows the answer before the controller finishes and reads back the moment the call ends. So a relayed pilot far from the relay, on a link that loses packets, will hear some calls past that line in v1, a cost we accept ([how late packets run through the relay](../findings/how-late-do-packets-run-through-the-relay-on-a-lossy-connection.md)).

In the same runs, both friends' PCs reached ours directly in 10 of 10 tries ([how often two home PCs connect directly](../findings/how-often-do-two-home-pcs-connect-directly.md)).

## Why a connection between every pair

The other way was to send everything through the flying machine, the PC of the pilot flying. That adds a hop between the other machines, and has to re-form at every change of who flies. A connection between every pair needs neither. In v1, with two pilots, the two are the same single connection anyway.

## What it commits us to

- Dual Input pins the exact versions of iroh, noq (n0's fork of the QUIC library quinn), and `iroh-relay`. The design leans on behavior iroh keeps private, such as its 60s timer for punching again, so moving to a new version is a change of its own.
- On Windows, iroh 0.96.1's `bind` hung on about half of one game's players' PCs (iroh's issue #3968; unverified on iroh 1.3). So a release build targets the baseline x86-64 CPU, and the transport binds under a 5s timeout and reports a failure rather than hanging.
- Two cores on one PC link directly, so tests between them never cross the relay unless they force it. The bench clears a core's IP transports so everything goes through a local relay.
- Wi-Fi, double NAT, mobile links, and two friends' routers paired with each other are still unmeasured. v1's recordings keep each connection's path, and its losses and round trip once a second, which a pilot sends with a bug report when we ask.
