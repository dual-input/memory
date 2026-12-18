---
title: How soon does data flow again after an outage?
about: [architecture/network]
date: 2026-10-23
evidence: measured
seen_on: [iroh 1.3.0]
code: [src/platform/network/src/links.rs, src/engines/transport/src/lib.rs, tools/bench/scenarios/network-outages.ts]
---

On a direct path, a fresh connection carried data 0.3s to 1.4s after the network came back, while a connection that lived through a 10s outage took 5s to 7s. Between two Dual Input cores that reach each other only through [the relay](../../parts/architecture/network/relay.md), the link came back 5.1s to 7.8s after a 10s cut, and 13.5s to 31.9s after longer ones, which fits a relayed dial waiting for iroh to reconnect to its relay.

An outage here is a total one: nothing gets through either way, direct or relayed, as when a home's internet drops. That's why a core closes a connection it has lost and dials a new one rather than waiting on the old ([when a link counts as lost and how it comes back](../how-it-works/when-does-a-link-count-as-lost-and-how-does-it-come-back.md)).

## p07, between our droplets

p07 ran twice on 2026-10-11: once at iroh's default path timers, a 15s path idle timeout and a 5s keep-alive, and once at the timers v1 uses, 2s and 0.67s ([how fast a connection moves to the relay](how-fast-does-a-connection-move-to-the-relay-when-its-direct-path-dies.md)).

- Endpoint A ran in a network namespace of its own on our Frankfurt droplet, behind a NAT that keeps its port, and endpoint B beside our New York relay. An endpoint is one copy of iroh, the library Dual Input connects through.
- Both listed both relays and kept their direct addresses, so they connected directly, with an 84ms round trip, and each sent the flight-model stream, 20 packets a second.
- A's endpoint ID was the lower, so A dialed. After a connection closed, it started a dial every 2s, each left running up to 30s, until one connected.
- `tc netem` dropped every packet both ways on A's link, direct and relayed alike, for 10s, 30s, 60s, and 120s, each followed by 90s with the link back. The link itself stayed up, so neither operating system saw a network change.

A fresh packet is one its sender made after the link came back. Each row is one run:

| Outage | Timers | The connection | Fresh data after the link came back, A to B / B to A | Carried by | A's home relay connected again, after the link came back |
| --- | --- | --- | --- | --- | --- |
| 10s | default | lived | 5.4s / 5.2s | the relay | never dropped |
| | v1 | lived | 7.1s / 7.2s | the relay | never dropped |
| 30s | default | lived | 1.3s / 2.1s | the relay | 3.7s |
| | v1 | timed out 30.2s after the drop | 0.4s / 0.4s | a redialed direct connection | 2.7s |
| 60s | default | timed out 34.3s after the drop | 1.4s / 1.4s | a redialed direct connection | 8.7s |
| | v1 | timed out 30.1s after the drop | 0.3s / 0.3s | a redialed direct connection | 20.1s |
| 120s | default | timed out 30.2s after the drop | 0.4s / 0.4s | a redialed direct connection | 23.8s |
| | v1 | timed out 30.1s after the drop | 0.4s / 0.5s | a redialed direct connection | 16.2s |

### A connection that lives through a short outage is the slowest

- **At the default timers,** A's direct path stopped sending about 3s into the outage, once its 12,000-byte congestion window was full of packets nobody had acknowledged. QUIC counted none of them lost, so from then on it sent only probes, at growing intervals. After the link came back it sent nothing more on that path, and 15s after the drop the path's idle timeout closed it. The relay took over, and data flowed through it at once.
- **At v1's timers,** both ends moved to the relay 2.0s into the outage, though A's dead link cut that path too. When the link came back, B received 71 of A's packets made during the outage within 1s, but nothing of B's reached A for 6.9s, and then B's QUIC counted 73 packets lost. Why B's packets waited, the run doesn't show. The relay's TCP connection to A backing off its resends through the outage would fit (unverified; a sample of that socket during the recovery would settle it).
- v1's timers don't help here. They move traffic to the relay sooner, but a total outage cuts the relay too, and their recovery from 10s was the slower of the two.

### Around the 30s edge

QUIC's connection timed out 30.1s to 30.2s after the drop, and 34.3s once, so a 30s outage sits on the edge: the default run's connection lived through it and the v1 run's didn't. In the default run's 30s outage, both ends had moved to the relay 15s in, data resumed through it, and the direct path returned 4.4s after the link. After each 10s outage, the direct path returned 19.0s to 19.3s after the link.

### Every dial still running connects

Every redial connected 0.2s to 1.3s after the link came back, directly, to the address B's endpoint address carried. Every attempt started during the outage connected too, up to 15 of them within 6.5s of the link's return, and A closed all but the first. So a redial has to cancel its older attempts. The transport does: a new dial to an endpoint aborts the one still running to it (`dial` in `src/engines/transport/src/lib.rs`), and the network starts one every 2s while a link is lost.

### The home relay connection

A's connection to its home relay, the relay its endpoint stays connected to so others can reach it, dropped 3.3s to 9.3s into each outage of 30s or more. It came back 2.7s to 23.8s after the link, within iroh's reconnect backoff of up to 16s plus its 10s connect timeout (read in iroh 1.3.0, `src/socket/transports/relay/actor.rs`, `ExponentialBuilder` and `CONNECT_TIMEOUT`). No redial in p07 waited for it, since each went direct.

## The stage 7 bench, between relayed cores

p07 didn't test a redial between pilots who reach each other only through a relay, which can't land until the dialed core's home relay connection is back. The stage 7 bench did, on 2026-10-22 and, in one more run of every scenario, on 2026-10-23: two Dual Input cores on one PC, everything through the bench's local relay with the cores' direct paths turned off, and a proxy in front of the relay that can cut each core's connection to it.

- **Every outage raised `LinkLost` 4,995ms to 5,001ms in.** A core loses a link 5s after it last heard from the other, and heartbeats go once a second, so in general a link goes 4s to 5s into a cut, depending on when the last heartbeat came (`EARLIEST_LOST_MS` in `tools/bench/network.ts`).
- **From each outage's end to `LinkUp` with `again`,** the link's return under the same restart count:

  | Outage | Back after |
  | --- | --- |
  | The proxy cutting both cores for 10s | 5.1s to 7.8s, in five runs |
  | for 30s | 16.8s and 26.8s |
  | for 60s | 14.8s and 16.3s |
  | for 120s | 30.2s and 31.9s |
  | The relay down for 40s, from its return | 18.3s and 26.2s |
  | A joiner's dials cut for 8s | 5.3s to 9.3s, in three runs |
  | A core suspended for 60s, from its resuming | 0.14s at most |

  The longer waits fit iroh's reconnect backoff for the home relay connection, up to 16s plus a 10s connect timeout, as p07's 23.8s did. The run didn't trace it (inference).
- **A dial still running when the link came back connected too.** The rule for [which connection stays](../how-it-works/which-connection-stays-when-both-pcs-dial-at-once.md) moved both cores onto one connection, raising `LinkUp` up to 3 times on each. A stream message sent before a move was lost with the connection it left, and messages sent 3s after the link came back all arrived.
- **A suspended core** was back within 0.14s of resuming, far sooner than after any cut. Why, the run doesn't show; a relay connection that outlived the pause, with nothing to reconnect, would fit (unverified).
- **A core killed and started again** opened from its session file and linked 38ms to 204ms after it started, through the relay, as a new link under restart count 1, so `again` was false, and the other core raised no `LinkLost` or `MemberOut`. On the pinned crates it took 52ms. That leaves out the time before the core is running again: the desktop app starts a crashed core after about 2s ([what comes back after something goes down](../how-it-works/what-comes-back-after-something-goes-down.md)).

Whether closing and redialing beats waiting on the old connection when two cores reach each other only through the relay is the one case nobody has shown. p07's evidence for redialing came from a direct path, and a relayed redial can't land until the dialed core's home relay connection is back, which took up to about 32s here ([tune the network from real sessions](../items/tune-the-network-from-real-sessions.md)).

The bench records the time from an outage's end to the link's return with no bound, since this first run was to set one (`tools/bench/scenarios/network-outages.ts`).

### On the pinned crates

On 2026-10-23 the four network scenarios ran again, on the crates iroh and noq are built from [pinned at 1.3.0](../decisions/why-are-irohs-versions-pinned-exactly.md). `LinkLost` came 4,996ms to 5,000ms in. The link came back 6.2s after a 10s cut, 22.0s after 30s, 28.8s after 60s, and 13.5s after 120s; 21.8s after the relay's 40s down; at once after a 60s suspension; and 0.1s after a joiner's 8s cut. That's 13.5s to 28.8s for the cuts of 30s and longer and the relay's 40s down, against 14.8s to 31.9s in the first run.

## Evidence

- p07: `experiments/areas/network/p07-outage/`, and its results in `experiments/areas/network/results/p07-outage-2026-10-11/`: `analysis.txt` from `analyze.mjs`, with each outage's timeline, and `raw/`, both endpoints' logs and the outage script's times.
- The bench: `experiments/areas/network/results/2026-10-22-stage-7-bench.txt`, each run's output, and `experiments/areas/network/results/2026-10-23-network-scenarios-on-pinned-crates.txt`.
