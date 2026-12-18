---
title: How often do two home PCs connect directly?
about: [architecture/network]
date: 2026-11-26
evidence: measured
seen_on: [iroh 1.3.0, three wired home PCs on Windows]
---

In our only run across real home networks, every time: 10 of 10 connections from each of two friends' PCs to ours went straight between the homes, with no relay in between. That held even through routers that let in only replies and answered no request to open a port, because each of them keeps one public port for every destination. The sample is three homes, all wired, so it says little about how often other pilots will need [the relay](../../parts/architecture/network/relay.md). v1's recordings will count that.

A direct connection is one whose packets run between the two PCs over UDP. When iroh, the library Dual Input connects through, can't get one through both pilots' routers, the connection runs through our relay instead ([how the pilots' PCs connect](../how-it-works/how-do-the-pilots-pcs-connect.md)).

## p03, on 2026-10-10

p03 ran three times on 2026-10-10, each for 35 to 43 minutes: from our PC, and from two friends' PCs, one nearer our droplet in New York and one nearer our droplet in Frankfurt. All three PCs were wired. Each made 10 fresh connections to each of four targets: three simulated routers on our droplets, and a peer running on our PC.

### The three routers

| | Our PC | Friend near New York | Friend near Frankfurt |
| --- | --- | --- | --- |
| Public port | One for every destination, not the PC's own port number | One for every destination, the PC's own port number | One for every destination, the PC's own port number |
| Lets in | Only replies from the address and port the PC sent to | Only replies from the address and port the PC sent to | Only replies from the address and port the PC sent to |
| UPnP, NAT-PMP, PCP | None answered | UPnP answered, an eero Pro 7, and granted a mapping | None answered |
| Public IPv6 | No | No | Yes, and 4 of 4 STUN servers answered over it |
| Idle port kept | Through 120s, gone by 150s | Through 15s, gone by 30s | Through 120s, gone by 150s |

UPnP, NAT-PMP, and PCP are the three ways a program can ask a home router to open a port. A STUN server tells a program which public address its request arrived from. Each idle-port check used a port that had seen one request and one reply; how long a port with steady traffic both ways lasts, the run doesn't show.

### Direct connections

Ten fresh connections to each target, with the median time from the connection opening to a direct path:

| Target | From our PC | Friend near New York | Friend near Frankfurt |
| --- | --- | --- | --- |
| Simulated router: one port, lets anyone in | 10 direct, 105ms | 10 direct, 84ms | 10 direct, 42ms |
| Simulated router: one port, only replies | 10 direct, 106ms | 10 direct, 105ms | 10 direct, 42ms |
| Simulated router: a new port per destination | 0 direct | 10 direct, 125ms | 0 direct |
| The peer on our PC | the same PC | 10 direct, 316ms | 10 direct, 106ms |

- **Between two routers that let in only replies,** ours and the friend near Frankfurt's, every connection went direct, though neither answered UPnP. Both keep one public port for every destination, so the port each side learns for the other is the one that works.
- **The router that picks a new port per destination** was reached directly only from the friend near New York. Those direct paths ran to ports it never advertised, which only the open UPnP mapping on that friend's router would let in (inference).
- **Every connection opened** in a median of 24ms to 159ms, about one round trip to the relay, which fits a connection that starts through the relay (inference). Those that went direct moved to it within the medians above, 42ms to 316ms.

### Why the keep-alive matters

A router forgets a port nobody uses, and a forgotten port breaks the direct path. The friend near New York's router forgot an idle port within 30s, and the others within 150s. Every router here kept one at least 15s, so iroh's path keep-alive, 5s by default, would hold a direct path's port open. Dual Input sends one every 0.67s ([how fast a connection moves to the relay](how-fast-does-a-connection-move-to-the-relay-when-its-direct-path-dies.md)), well inside that.

## Our PC sits behind carrier-grade NAT

Carrier-grade NAT is a second router at the internet provider, shared by many homes, which a home's own router sits behind. A traceroute from our PC on 2026-11-26 showed our router at a private address, then the provider's next hop at an address in 100.64.0.0/10, the range set aside for carrier-grade NAT.

If the provider's setup was the same on 2026-10-10, which we believe but haven't checked, both friends reached our PC directly through it, 10 of 10 times each, with nothing on our side answering UPnP, NAT-PMP, or PCP. It works because the address and port the world sees for our PC, the carrier-grade NAT's, stay the same for every destination, as the table shows for our router. So carrier-grade NAT doesn't always stop a direct connection. One that gives each destination its own port is still unmeasured.

## What the sample lacks

- Wi-Fi, though most simmers are expected to be wired.
- A mobile link.
- Double NAT, beyond the carrier-grade NAT above.
- A real router that picks a new port per destination; only a simulated one stood in for it.
- An IPv6 path between pilots, since only one of the three PCs had a public IPv6 address.
- Two friends' routers paired with each other. p03's test between friends failed in the build they ran: each tester opened its side endpoint with relays turned off, and iroh then leaves the relay out of that endpoint for good (read in iroh 1.3.0, `src/endpoint.rs`, `From<RelayMode>`). The friend near New York's copy dialed the friend near Frankfurt's with only that PC's public addresses, and timed out after 20s. It had no IPv6 of its own, and the other router lets in only replies.

## What research estimated before

Before p03, research on 2026-10-06 put the share of pilot pairs that need the relay between 5% and 31%. No source had measured home simmers, so the estimate came from other populations:

| Source | Data from | What was counted | Result |
| --- | --- | --- | --- |
| [Trautwein et al.](https://arxiv.org/abs/2510.27500), libp2p's hole-punching campaign | 2022-12 | 4.4M hole punches from volunteers' clients in 859 networks | 70% ± 7.1% connected directly, 97.6% of those on the first try; the authors warn their volunteers may sit on friendlier networks than most |
| [ProbeLab](https://probelab.io/blog/can-libp2p-punch-through-nats/) | Published 2026-08-03 | 43,684 IPFS peers, by the kind of router each sat behind | 3.9% behind a symmetric NAT, a lower bound, since 42.5% couldn't be told apart |
| [callstats.io, via webrtcHacks](https://webrtchacks.com/usage-stats/) | 2015-01 to 2016-02 | Conferences in the WebRTC apps of 100 or more customers | 22% needed a relay, and 9% needed TCP; method unpublished |
| Tailscale, [NAT traversal improvements](https://tailscale.com/blog/nat-traversal-improvements-pt-1) | Published 2025-10-15 | Connections between Tailscale's machines | "well north of 90%" direct, claimed |
| [Richter et al.](https://arxiv.org/abs/1605.05606), IMC 2016 | To 2016-03 | Carrier-grade NAT, by network | In 17% to 18% of fixed-line providers' networks and over 90% of mobile ones |

A symmetric NAT is a router that picks a new public port for each destination. A pair fails when both pilots sit behind one, or when one does and the other's router doesn't accept packets from a port it never sent to. With h the share of pilots behind a symmetric NAT, o the share of the rest whose router accepts such packets, and f the failure rate between two routers that should connect, the failing share is h² + 2h(1−h)(1−o) + (1−h)²f. We assumed h from 5% to 10% and f from 5% to 15%, which no source gives, and o is unknown, so the share runs from 5%, with every router accepting, to 31%, with none (arithmetic). IPv6 on both ends and a port opened on the router lower it by amounts nobody has measured for pilots like ours.

## What will count the real share

The transport tells the core which path each connection runs on, direct or a relay's URL, whenever it changes, and once a second each connection's packets sent and lost and its round trip (`Path` and `Stats` in `src/engines/messages/src/net.rs`). Each is an input to the core's loop, so the recording that bug reports carry holds them, and v1's recordings will show how many pilots end up relayed.

## Evidence

- p03: `experiments/areas/network/p03-home-networks/`, and its results in `experiments/areas/network/results/p03-home-networks-2026-10-10/`: `analysis/digest.txt`, one summary per run in `analysis/`, and `raw/`, every tester's upload with each public address replaced by a label.
- The traceroute: `tracert` from our PC, 2026-11-26.
- The 2026-10-06 estimate: the sources linked above; no probe ran.

## History

- 2026-11-26: We took p03's sample to have no carrier-grade NAT, and counted carrier-grade NAT among what it lacked. A traceroute that day showed our PC behind one.
