---
title: Why do we run one relay, in Frankfurt?
about: [architecture/network/relay]
date: 2026-11-20
rests_on: [how-late-do-packets-run-through-the-relay-on-a-lossy-connection]
---

Because while Dual Input has no users, one relay costs less to run than two, and a second is one more server to keep running. It runs at `fra.relay.dualinput.app`, on a $4 DigitalOcean droplet in fra1 with 1 vCPU and 512 MiB. We decided this on 2026-11-20, and `src/relays/relays.toml` lists `fra` alone.

[The relay](../../parts/architecture/network/relay.md) carries a session's traffic only when the two pilots' PCs can't connect directly, so most sessions never touch it. It runs [iroh-relay unmodified](why-do-our-relays-run-iroh-relay-unmodified.md).

## What one relay costs

- **A relayed pilot far from Frankfurt, on a lossy link, is held back longest.** The relay carries everything over TCP, so a lost packet holds back everything behind it, longer the farther the sender is from the relay. At 3% loss, the slowest packet in a hundred came 53ms late through a relay 22ms away and 534ms late through one 131ms away ([how late packets run through the relay](../findings/how-late-do-packets-run-through-the-relay-on-a-lossy-connection.md)). So a relayed pilot in North America, or farther, on a connection that loses packets, hears ATC and sees traffic later than one in Europe.
- **A restart or outage of the relay stops every relayed session** until the cores connect again. With two relays, only the sessions through the one that went down would stop. Sessions on a direct path don't notice.

## Why our own droplet over n0's managed relays

n0, the company that makes iroh, hosts relays for a fee, but they don't take what [our relays commit us to](why-do-our-relays-run-iroh-relay-unmodified.md): tokens of our own and a cap for each client. Only their dedicated relays lock a version.

- **Their shared relays,** at $19 a month for 4 relays and 100 GB, admit an endpoint through a token n0's own preset mints from a project API key. They state a 5 MB/s limit without saying what it applies to, and lock no version.
- **Their dedicated relays** lock a version, at $199 a month for each region.

(Documented: [shared relays](https://docs.iroh.computer/iroh-services/relays/shared), [dedicated relays](https://docs.iroh.computer/iroh-services/relays/managed), [pricing](https://www.iroh.computer/pricing), undated, read 2026-10-16.)

A $4 droplet comes with 500 GiB of transfer a month, pooled across our DigitalOcean team, and DigitalOcean bills $0.01 a GiB beyond it (documented, research report 06, `experiments/areas/network/results/2026-10-10-transport-research-reports/06-relay-hosting-and-cost.txt`, prices fetched 2026-10-09).

## How much it carries

About 3,200 relayed session-hours a month fit in that transfer (arithmetic). p06's busy mix, the busiest live traffic we expect from a v1 session, before a replay or a catch-up, comes to about 168 MB an hour out of the relay, counting 130 to 150 bytes of overhead on each relayed packet, which is unverified. 500 GiB is about 537 GB, so it holds about 3,200 such hours. Each further 1,000 hours would cost about $1.60 in transfer.

## Adding a relay

A relay added to `src/relays/relays.toml`, with a token for it in the private repository of tokens, reaches pilots with the next release, since each release compiles its default relay list in. [How a relay is deployed](../how-it-works/how-is-a-relay-deployed.md) covers the rest. With two or more relays, each pilot homes at the one with the lowest latency, and which one a relayed pair runs through depends on who dialed ([which relay carries a relayed connection](../findings/which-relay-carries-a-relayed-connection.md)).

v1's recordings keep each connection's path, and its losses and round trip once a second, which will show how many pilots end up relayed, far from Frankfurt, on lossy links, and so whether a second region pays for itself ([tune the network from real sessions](../items/tune-the-network-from-real-sessions.md)).

## Open

- **Whether 1 vCPU and 512 MiB carry a busy evening.** p03, p05, p06, and p07 measured iroh-relay on droplets with 2 vCPUs and 2 GiB (`SIZE` in `experiments/areas/network/p03-home-networks/deploy/deploy.mjs`). On 2026-10-23 a bench run on two 1-vCPU droplets saw a few single packets run far late while the p99 stayed low, which a stall of the droplet's one CPU would give (unverified). The relay's CPU and memory through real sessions will tell ([does one small droplet carry the relay on a busy evening?](../items/does-one-small-droplet-carry-the-relay-on-a-busy-evening.md)).

## History

- 2026-11-20: From 2026-10-11, we planned relays in at least two regions, so that more pilots sat near one. From 2026-10-16 those were two droplets of ours, in New York (`nyc.relay.dualinput.app`) and Frankfurt, at $4 to $6 a month each, $8 to $12 for both, pooling 1,000 GiB of transfer, about 6,000 relayed session-hours. We dropped New York to run one relay while Dual Input has no users.
