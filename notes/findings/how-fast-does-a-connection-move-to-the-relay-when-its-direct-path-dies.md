---
title: How fast does a connection move to the relay when its direct path dies?
about: [architecture/network]
date: 2026-10-10
evidence: measured
seen_on: [iroh 1.3.0]
code: [src/engines/transport/src/lib.rs]
---

In one path idle timeout, which Dual Input sets to 2 seconds. When a direct path between two home PCs stops carrying packets with no warning, iroh keeps sending on it until that timeout runs out, so nothing arrives, and then moves the connection to [the relay](../../parts/architecture/network/relay.md). It comes back to the direct path within about a minute of that path working again.

A connection between two pilots' PCs can hold several paths, one direct and one through the relay, but iroh sends on one at a time ([how the pilots' PCs connect](../how-it-works/how-do-the-pilots-pcs-connect.md)). The path idle timeout is how long a path may go without hearing anything before iroh gives up on it. A path keep-alive is a small packet iroh sends to keep a quiet path, and a router's port for it, open.

## p03, with a firewall cutting the direct path

p03 ran on 2026-10-10 from our PC and two friends' home PCs. In each run, the PC connected directly to a peer behind the simulated router that lets anyone in, on the droplet nearer it, and a firewall there dropped the direct path mid-session while the flight-model stream, 20 samples a second, ran over it. Each path idle timeout ran twice, set on both ends through `QuicTransportConfigBuilder::default_path_max_idle_timeout`:

| Path idle timeout | To the relay | Back to direct, after the path works again |
| --- | --- | --- |
| 15s, iroh's default | 15.0s | 29.9s |
| 5s | 5.0s | 39.9s |
| 2s, Dual Input's | 2.0s | 42.9s |

- **All three runs matched to within 0.06s.** The flight-model stream went silent for exactly the timeout, then resumed through the relay.
- **No move happened that a cut didn't cause.** Across 55 connections in each run, the only 6 moves from a direct path to the relay each came inside a cut.

### Back to direct on iroh's 60s punch

iroh tries hole punching again on a new connection, on a network change the operating system reports, on new candidate addresses from either side, and every 60s while no direct path has a round trip of 10ms or less (read in iroh 1.3.0, `src/socket/remote_map/remote_state.rs`, `UPGRADE_INTERVAL`, `GOOD_ENOUGH_LATENCY`, and `check_connections`). The three return times differ by exactly the differences between the timeouts, and each return came about 55s after the cut, 60s after the connection opened, which fits all three returning on the same 60s tick (inference).

### The keep-alive must sit below the timeout

Each end's path keep-alive was a third of the timeout, 0.67s at 2s, set through `default_path_keep_alive_interval`. iroh's default keep-alive is 5s (read in iroh 1.3.0, `src/socket.rs`, `HEARTBEAT_INTERVAL`). Above a 2s timeout, an idle backup path, such as the relay path while the direct one carries everything, would time out between keep-alives and be gone when it's needed (inference). With the lowered keep-alive, the relay path stayed open, and it took over every time.

## What Dual Input sets

The transport sets the path idle timeout to 2s and the keep-alive to 0.67s, `PATH_IDLE` and `PATH_KEEP_ALIVE` in `src/engines/transport/src/lib.rs`. We accepted the 2s, and the return to direct up to 60s after the path works again ([why Dual Input connects through iroh](../decisions/why-does-dual-input-connect-through-iroh.md)).

A link counts as lost only after 5s with nothing heard, above these 2s, so the move alone never loses a link ([when a link counts as lost](../how-it-works/when-does-a-link-count-as-lost-and-how-does-it-come-back.md)). One-off packets sent into the dead path in those 2s stay lost, since they're never resent.

## A short stall can cost a minute of relaying

A stall that holds a direct path's packets for 2s trips the timeout as a dead path would, and the connection then stays on the relay until iroh's next 60s punch finds the direct path again. So a 2s stall on a direct path could cost up to a minute of relaying (inference). p03's PCs were all wired and saw no such stall. The transport reports each change of path to the core as an input (`Path` in `src/engines/messages/src/net.rs`), so the recording that bug reports carry holds every move to the relay, and shows which came with no network change.

## Evidence

p03: `experiments/areas/network/p03-home-networks/`, and its results in `experiments/areas/network/results/p03-home-networks-2026-10-10/`: `analysis/digest.txt`, whose `switch` lines give each run's move to the relay and back, one summary per run in `analysis/`, and `raw/`.
