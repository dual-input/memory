---
title: How is the network tested?
about: [architecture/network]
date: 2026-10-23
code: [tools/bench/scenarios/network.ts, tools/bench/relay/, tools/bench/droplet/, src/platform/network/tests/, src/engines/transport/tests/, src/backend/test/]
---

At three levels: each crate's own tests, the bench, where two or three real cores on one PC connect through local relays, and runs by hand between our droplets, which test a direct path under loss. The first two run in CI. The third runs at each change of iroh's or noq's version.

| Level | What runs | What it's for |
| --- | --- | --- |
| The crates' tests | The network crate, the transport, and the backend, each alone | Every rule, and exact timing |
| The bench | Two or three cores on one PC, through relays of the bench's own, behind proxies that hold bytes back or cut them | The parts together, and what a relay's loss and outages do |
| By hand on our droplets | A small Linux build of the core, between two droplets, under `tc netem` | v1's busiest traffic on a direct path that drops packets |

The core is the Dual Input program on each pilot's PC. The network crate makes its decisions about links and channels, and the transport, at the core's edge, runs iroh, the library that connects two PCs directly or through a relay.

## The crates' own tests

- **The network crate,** `src/platform/network/tests/network.rs`, is driven through the kernel as the core's edge drives it: the transport's events go in, and its commands come out, with no network at all. It covers each link's rules, the first message's checks and refusals, which of two connections stays, a leave against a lost link, a higher restart count, the heartbeat's clock exchange, the backend's requests and their signatures, and the check of what the PC reaches. It also holds cases the bench can't stage, since the session crate always sends a first message, such as the stream data and one-off packets that come on a connection before its first message has passed. `relays.rs` beside it tests the build's default relay list, with and without the private tokens.
- **The clock offset and its slewing** have unit tests of their own in `src/platform/network/src/clock.rs` and `slewed.rs` ([how a core estimates another PC's clock](how-does-a-core-estimate-another-pcs-clock.md)).
- **The transport,** `src/engines/transport/tests/transport.rs`, links two transports in one process through a relay in that process, over plain HTTP with a token. It covers both kinds of delivery, a dial that replaces the one running, a packet dropped once its deadline passes, a burst of one-off packets that loses none to QUIC's queue, and closing the endpoint.
- **The backend,** `src/backend/test/`, runs the Worker under `wrangler dev --local` on a local D1 with its migrations applied (`tools/lib/backend.ts`), and sends each request as the JSON a core sends. It covers codes, members, lapses, the hourly sweep, wrong codes counted by address and IPv6 /64, signatures, versions, and the health request. A released path's tests are never edited, since one backend serves every release in use.

## Two cores on one PC

Two cores on one PC connect directly unless they're stopped from it. p04, on 2026-10-11, ran two iroh endpoints in two processes on our development PC, with relays off: each drew its own key and bound its own ports, and the dialer connected in 2.2ms over the PC's own address, with 20 round trips of 45µs to 676µs. So two cores on one PC need nothing special to link, but nothing they send would ever cross a relay.

That's how a broken relay went unseen once before. In FS Copilot, a shared-cockpit add-on we worked on in a fork before Dual Input, the relay dropped every one-off packet, and nobody noticed, because its two instances on one PC punched through to each other and the direct copies carried every test.

So the bench sets each core's `network.relays-only` setting, which has the transport build its endpoint with its IP transports cleared (`Builder::clear_ip_transports()`). Every packet then goes through a relay. One case turns it off, to time a join on a direct path.

## The bench

### Its relays

Each of the bench's relays is `tools/bench/relay`: `iroh-relay`'s own server, run as a library, on `127.0.0.1` over plain HTTP. It admits only a client with the test token `bench-token`, and caps each client at 256 KiB/s, the production cap that `src/relays/relays.toml` gives our relay. With a test token, CI needs no access to the private repository that holds our relays' real tokens.

In front of each relay sits a TCP proxy, in the same program, which the cores' relay list names in the relay's place. The proxy tells one core's connection from another's by the process that owns it, from Windows' table of TCP connections, and takes commands from the scenario to act on one core or on all of them:

- **Cut:** closes the core's connections, and refuses new ones for a while.
- **Hold back:** at a given rate, holds a read back, and every byte behind it, for a given time.
- **Delay:** adds a fixed delay each way.
- **Down:** stops the relay itself, until it's started again.
- **Rates:** reports each core's bytes sent and its busiest second.

Holding bytes back stands in for loss because, through iroh's relay, QUIC never sees a lost packet. The relay carries each pilot's traffic over one TCP connection, which resends a lost packet and holds everything behind it meanwhile ([how late packets run through the relay](../findings/how-late-do-packets-run-through-the-relay-on-a-lossy-connection.md)). So the bench holds a read for a round trip and a quarter, about the time TCP takes to resend, of the round trips to the relay that our probes measured through Frankfurt and New York: 28ms of 22ms, and 105ms of 84ms, at a 1% and a 3% rate, with half the round trip added each way. The proxy draws once for each read, and one read can carry several of the relay's frames, so in a burst fewer than 1% or 3% of packets are held.

The proxy asks Windows for 1ms timers, and writes a read at once when nothing holds it back. Its first version waited a Windows timer tick, about 15.6ms, on every read, unevenly each way, which gave every probe a p99 of about 20ms and the clock offsets about 3.8ms (2026-10-22).

### Plain HTTP

A core reaches the bench's relays over `http://`, which iroh's relay client maps to a WebSocket with no TLS (read in iroh-relay 1.3.0, `src/client.rs`). The transport asks such a relay for no QUIC address discovery, the probe by which a relay tells an endpoint its public address, since it needs TLS and a plain HTTP relay never answers it. Before that, each core waited 3s after binding before it took a home relay, so a join on a direct path took 4.1s instead of 1.2s (2026-10-22). Our relays serve HTTPS, and are asked.

### Its backend

The cores' backend is the real Worker, run locally on a local D1 as its own tests run it, which the `network.backend` setting points them at ([what the network shows the pilot](what-does-the-network-show-the-pilot.md)).

### The network's scenarios

Four scenarios in `tools/bench/scenarios/` test the network. Run them with `node tools/bench.ts network network-outages network-loss network-relays`.

| Scenario | Its cases |
| --- | --- |
| `network.ts` | Two cores host and join through the backend and link through the relay; a 10s cut loses the link on both, no sooner than 3.5s in, and it comes back; data then flows both ways, and each core's estimate of the other's clock offset is within 1ms of 0, since both read one PC's counter. A core killed and started again links under restart count 1, as a new link and not a return. A joiner whose dials are cut for 8s redials and links after. A core opening under another session's code is refused, and both cores' logs say so, with the running session untouched. A join on a direct path links within 3s, moves to the direct path, and shows its path and round trip in the network's slice |
| `network-outages.ts` | Cuts of both cores for 30s, 60s, and 120s, the relay down for 40s, and a core suspended for 60s: each cut loses the link 3.5s to 6.5s in, and the time from each outage's end to the link up again is recorded with no bound. After the five outages, each core's cockpit stream has had a replay for each |
| `network-loss.ts` | The busiest traffic for 20s through each of the four holds: the streams' p99 lateness within 17ms of the one-off packets', and no newest-only packet after a newer one. With three cores and one held back, the other pair's one-off packets come within 50ms and the held core's over 100ms late. The busiest traffic for 65s: the sender's busiest second through the relay under the cap, with each core's CPU and the receiving loop's minute of stats |
| `network-relays.ts` | Two relays, the host homed at one and the joiner at the other by the proxy's delay: both directions cross the host's home relay, since the joiner dialed ([which relay carries a relayed connection](../findings/which-relay-carries-a-relayed-connection.md)). Then the host's home relay is cut from it for 60s, and whether the link stays up, or how long it takes to come back, is recorded |

The busiest traffic is that of p06, our probe of v1's channels through the relay: about 121 one-off packets and 20 cockpit messages a second. A missed timing budget, such as the join's 3s or the streams' 17ms, is printed but fails nothing in CI, since shared machines time too unevenly. Timing is judged on our development PC.

Other scenarios test what the network carries for other parts: a takeover during a cut in `cockpit.ts`, and a pilot flying who leaves or quits mid-flight in `session.ts`.

What the scenarios found on 2026-10-22 and 2026-10-23 is in [how soon data flows again after an outage](../findings/how-soon-does-data-flow-again-after-an-outage.md) and in the findings it links to.

## By hand, on our droplets

A direct path drops packets itself, which QUIC sees and answers by sending less, so a relay's held bytes can't stand in for it. Dropping packets takes `tc netem`, which is Linux's, and the core runs only on Windows. So that case runs by hand on our droplets, the small DigitalOcean servers we rent: at the network's stage of the build, and whenever iroh's or noq's pinned version changes ([why iroh's versions are pinned exactly](../decisions/why-are-irohs-versions-pinned-exactly.md)).

`tools/bench/droplet` is a small core for Linux: the kernel's loop with the clients and network crates, a test unit that sends p06's busy traffic, and the transport at an edge of its own. It builds as a static program for `x86_64-unknown-linux-musl`, which first showed that the network crate and the transport build on Linux. The listening end runs `iroh-relay`'s server as a library inside the same program, on port 3340, which only introduces the two ends before iroh finds the direct path, so the run needs no DNS and no relay of ours.

`node tools/bench/droplet/run.ts` reaches each droplet over SSH as root, and runs the dialer in a network namespace of its own on the Frankfurt droplet, whose link alone drops packets each way at 0%, 1%, or 3%. The listener runs on the same droplet, with 11ms added each way, for a 23ms round trip, or on a droplet in New York, about 85ms away. Each run takes 60s and about 15s more, and leaves each droplet as it found it. `report.ts` prints the report of every build run into the same folder side by side.

The first run, on 2026-10-23, also ran once without the transport's newest-only slots, on a copy patched to drop them, so the transport carries no switch for them ([what that showed](../findings/do-the-newest-only-slots-change-when-packets-arrive.md)). Every later run tests the transport as it ships. That run's far case went to our New York droplet, and we've since dropped the relay there ([why we run one relay](../decisions/why-do-we-run-one-relay-in-frankfurt.md)), so the next run needs a droplet that far away again.

## Why it's split this way

We decided on 2026-10-16 that the bench stands in for a relay's loss with a proxy, and a direct path's loss runs by hand:

- CI runs on Windows only, and `iroh-relay` 1.3.0 builds and runs there. On 2026-10-16, `cargo install iroh-relay --version =1.3.0 --features server --locked` built it on our development PC in 50s. Run with `--dev`, it answered `/ping` with a 200 on `http://[::1]:3340` and timed out on `http://127.0.0.1:3340`, since dev mode binds an IPv6 socket, which on Windows takes only IPv6 unless the program says otherwise (inference). The bench's relay, as a library, binds `127.0.0.1` itself.
- Through iroh's relay, QUIC sees only late packets, so held bytes stand in for loss there.
- Only a direct path's loss needs packets dropped, and that takes Linux.

Evidence: `experiments/areas/network/results/2026-10-16-iroh-relay-on-windows.txt`, `2026-10-22-stage-7-bench.txt`, `2026-10-23-network-scenarios-on-pinned-crates.txt`, `2026-10-23-droplet-run/`, and p04's `p04-two-cores-2026-10-11-08-40-22.txt`, all in `experiments/areas/network/results/`.
