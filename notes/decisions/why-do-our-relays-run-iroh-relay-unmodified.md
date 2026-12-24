---
title: Why do our relays run iroh-relay unmodified?
about: [architecture/network/relay]
date: 2026-12-19
rests_on: [how-late-do-packets-run-through-the-relay-on-a-lossy-connection]
---

Because iroh-relay, the relay server n0 ships with iroh, already does what our relay has to do, in Rust, with nothing of ours on it, and every alternative cost more than the stalls it brings. It carries packets over TCP, so a lost packet holds back everything behind it, and we accept that for v1. It admits only Dual Input, through shared tokens each release carries. We decided this on 2026-10-11, once [iroh was chosen](why-does-dual-input-connect-through-iroh.md), since the relay's language follows from the transport.

[The relay](../../parts/architecture/network/relay.md) carries a session's traffic when the two pilots' PCs can't connect directly. iroh-relay as it comes admits everyone. With shared tokens in its configuration, it admits only a client that presents one of them, and it can list two at once (read in iroh-relay 1.3.0, `src/main.rs`, `AccessConfig`). It reads that list only when it starts.

## What it was chosen over

| Option | Why it fell |
| --- | --- |
| A relay that carries UDP | Under the same loss, a UDP relay lost about what was dropped and stayed within 81ms at p99, far better than TCP ([how late packets run through the relay](../findings/how-late-do-packets-run-through-the-relay-on-a-lossy-connection.md)). But with iroh it means TURN plugged in through `unstable-custom-transports`, an API with no stability promise that broke in 1.1.0, and we'd still need an iroh relay beside it |
| A Cloudflare Worker, which is what our backend runs on | It takes HTTP requests and WebSockets, and no plain TCP connection from outside ([Cloudflare's docs](https://developers.cloudflare.com/workers/runtime-apis/tcp-sockets/), as of 2026-10-08). Cloudflare named UDP only as something to come ([its post of 2026-08-03](https://blog.cloudflare.com/grpc-workers/)) |
| Cloudflare's TURN service | It carries UDP alone, so it needs the same plug-in as the first row, and an iroh relay beside it. It costs $0.05 a GB after 1,000 GB free each month ([pricing](https://developers.cloudflare.com/realtime/sfu/platform/pricing/), as of 2026-10-08) |
| n0's free public relays | n0 calls them "suitable for development and hobby use only" (documented, [public relays](https://docs.iroh.computer/iroh-services/relays/public), as of 2026-10-11) |
| iroh-relay admitting everyone | Any other iroh application could use our relays |
| Tokens served to the cores rather than carried in each release | Serving them takes a service of its own. Every member of a session runs one release, so tokens shipped in the release need none |
| Each pilot's own relay list | iroh presents a relay's token only to relays in its own list (read in iroh 1.3.0, `src/socket/transports/relay/actor.rs`, `start_active_relay`). Two pilots whose lists differed couldn't reach each other's home relays, the relay each one's endpoint stays connected to |

So a session uses its host's relay list. The backend hands it to each joiner, and the joining core builds its endpoint from iroh's `presets::Minimal` with `RelayMode::Custom` and exactly that list, which makes one list per session true by construction. iroh's other preset, `presets::N0`, would publish each pilot's endpoint ID and home relay to n0's DNS (read in iroh 1.3.0, `src/endpoint/presets.rs`).

Who hosts the relays, and how many there are, is [a decision of its own](why-do-we-run-one-relay-in-frankfurt.md).

## The cost we accept

The relay carries everything over one TCP connection per pilot. It loses nothing, but a lost packet holds back every packet behind it, on every channel, until TCP resends it. The hold-up grows with the sender's round trip to the relay: at 3% loss, the slowest packet in a hundred came 53ms late through a relay 22ms away and 534ms late through one 131ms away ([how late packets run through the relay](../findings/how-late-do-packets-run-through-the-relay-on-a-lossy-connection.md)).

We accepted that for v1 on 2026-10-10, with an adaptive buffer for ATC audio. A relayed pilot far from the relay, on a link that loses packets, will hear some ATC calls past the 300ms line at which a readback on Discord overtakes them.

## What it commits us to

- **Shared tokens that each release carries.** Each release's default relay list holds each relay's URL, its newest token, and its cap. A token changes only with a release, and a relay lists the old token and the new one until the old release is out of use. Tokens keep other iroh applications off our relays, though not someone who reads a token out of Dual Input. [How a relay is deployed](../how-it-works/how-is-a-relay-deployed.md) gives the order a new token goes in.
- **A cap on how fast one client sends.** Each relay caps what one client sends it, set in iroh-relay's `limits.client.rx`, above the live traffic of [a crew of 25](how-many-pilots-can-a-crew-have.md): 2 MiB/s today. The transport paces everything it sends through a relay below the cap the relay list gives.
- **A restart drops every relayed connection.** A change of tokens or an upgrade restarts the relay, since it reads its tokens only when it starts. Every relayed connection through it then drops until a redial lands, which waits for the dialed core's connection to its home relay to come back, as long as 23.8s after an outage in p07 ([how soon data flows again after an outage](../findings/how-soon-does-data-flow-again-after-an-outage.md)). So we restart relays at a quiet hour, and upgrade them before the release that carries a new iroh ([why iroh's versions are pinned exactly](why-are-irohs-versions-pinned-exactly.md)).
- **Each pilot homes at the relay with the lowest latency,** as iroh picks it, never by cost ([which relay carries a relayed connection](../findings/which-relay-carries-a-relayed-connection.md)).
- **A setting that points a group at relays of its own.** The core's relay list is a setting whose default each release compiles in. Today it's a development setting, which a developer edits in `settings.json` and no app shows.

## History

- 2026-12-19: The cap on each client was 256 KiB/s.
- 2026-11-20: This decision also had us run relays in at least two regions, so that more pilots sat near one. [One relay, in Frankfurt](why-do-we-run-one-relay-in-frankfurt.md), replaced that.
