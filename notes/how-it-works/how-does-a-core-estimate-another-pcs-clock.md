---
title: How does a core estimate another PC's clock?
about: [architecture/network/channels]
date: 2026-10-22
code: [src/platform/network/src/clock.rs, src/platform/network/src/slewed.rs, src/platform/network/src/lib.rs]
---

From the heartbeat. Once a second on each connection, each core's heartbeat carries one clock exchange, and from each exchange's four stamps the receiver works out the other PC's offset the way NTP, the protocol that sets internet clocks, does. It keeps the result from whichever of the last 8 exchanges had the shortest round trip. A feature that draws what another PC sent applies that estimate through `Slewed`, which moves at most 5ms a second, so a jump in the estimate never jumps what's drawn.

The core is the Dual Input program on each pilot's PC. Every time in a message between cores is µs on its sender's `QueryPerformanceCounter`, Windows' counter that runs from the PC's start and ignores changes to the system clock. Two PCs' counters start at different moments and run at slightly different rates, so a core needs, for each other core, the other counter less its own. With that, flight-model sync, for example, can tell when the pilot flying's aircraft was where its sample says.

## One exchange

The heartbeat is the network's own channel, number 1, a one-off packet: sent once and never resent ([the channels](what-channels-carry-a-session.md)). It goes out once a second on each connection whose link is up, and only while a session is open, so a core with no session puts no heartbeat into its recording (`heartbeat_out` in `src/platform/network/src/lib.rs`). Each heartbeat carries the last heartbeat this core received on that connection: that packet's send stamp and the stamp of its arrival (`Heartbeat` in `src/engines/messages/src/net.rs`, both 0 before one has come).

When core A receives a heartbeat from core B, it has four stamps (`heartbeat_in` in `src/platform/network/src/links.rs`):

| Stamp | What it is | On whose counter | Where it comes from |
| --- | --- | --- | --- |
| T1 | When A's earlier heartbeat left | A's | The transport wrote it on A's heartbeat, and B echoes it back |
| T2 | When that heartbeat reached B | B's | B's queue stamped it, and B echoes it back |
| T3 | When this heartbeat left B | B's | The transport wrote it on this packet |
| T4 | When this heartbeat reached A | A's | A's queue stamped it |

- **A send stamp is the transport's.** The transport, which runs iroh at the core's edge, adds 8 bytes of µs to the heartbeat's packet as it hands the packet to QUIC, so the time the core's loop took to get there stays out of the time on the path (`src/engines/transport/src/conn.rs`). The heartbeat is the only channel stamped this way.
- **A receive stamp is the queue's.** Every input the core takes is stamped as the edge pushes it into the loop's queue, and that stamp is the heartbeat's arrival time.

From those, `Offset::exchange` in `src/platform/network/src/clock.rs` works out:

- the offset, B's counter less A's: **½[(T2 − T1) + (T3 − T4)]**;
- the round trip: (T4 − T1) − (T3 − T2), the time on the path both ways, less the time B held the echo before replying.

It keeps the last 8 exchanges, and `estimate` gives the offset from the one with the shortest round trip, or nothing before the first. A heartbeat that sat waiting for QUIC, or behind a busy loop, has a longer round trip, so it doesn't win. The same goes for one that waited for room in QUIC's queue after its stamp: its stamp is early, so its round trip comes out long ([how a core sends what matters first](how-does-a-core-send-what-matters-first.md)).

**A lost heartbeat costs nothing but its place.** It's a one-off packet, so nothing resends it. The other core's next heartbeat echoes the last one that did arrive, so the exchange it makes still holds. At worst one of the 8 is an older measurement.

## The error that's left

- **Both directions are assumed to take equal time.** When they don't, the estimate is off by half the difference between them. A relayed connection, whose two legs to the relay can differ, can make that larger than a direct one.
- **The estimate can step when the connection moves between paths,** as when a dead direct path gives way to the relay ([how fast that happens](../findings/how-fast-does-a-connection-move-to-the-relay-when-its-direct-path-dies.md)). The round trips change, so the exchange the filter keeps changes, and the offset can jump by however much the new path's two directions differ.
- **What's left inside each stamp:** the time between the socket and the queue on arrival, and between QUIC and the wire on departure. The shortest round trip keeps that small.
- **The counters drift between exchanges.** Two PCs' counters part by up to 39 ppm ([how far apart two PCs' clocks drift](../findings/how-far-apart-do-two-pcs-clocks-drift.md)), so the kept exchange, at most 8s old, is off by up to about 0.3ms for that reason alone.

## A restarted core

A core keeps each sender's offset by that sender's pilot ID and restart count (`offsets` in `src/platform/network/src/lib.rs`), as it keeps everything about a sender ([how the PCs connect](how-do-the-pilots-pcs-connect.md)). A core counts its restarts, and a restart can mean a new timeline, for example after the PC restarted. So a higher restart count starts the estimate afresh, from that core's first exchange, and nothing of the old count's exchanges carries over. `Network::offset` takes a `Sender`, the pilot and restart count a message came with, and gives that pair's estimate.

## Applying it: `Slewed`

The network's estimate can step, and a 10ms step taken at once would move an aircraft drawn at 150 kt by 0.8m in one frame. So a feature doesn't apply the estimate directly. It keeps a `Slewed` for each sender (`src/platform/network/src/slewed.rs`):

- The first time, it takes the estimate as it is.
- After that, the offset it applies moves toward the estimate by at most 5ms for each second since it last moved, so what's drawn runs at most 0.5% fast or slow while it catches up. A 30ms step takes 6s to reach.
- A move worth less than a µs leaves the time where it was, so short gaps add up until they're worth one.

Flight-model sync draws the pilot flying's aircraft by it ([the flight model](../../parts/flight-model.md)), and traffic its copies of the traffic host's AI aircraft. Flight-model sync starts a fresh `Slewed` each time it starts following a pilot flying, and traffic each time the traffic host's restart count changes (`src/features/flight-model/core/src/lib.rs`, `src/features/traffic/core/src/receive.rs`).

## In the recording

Each heartbeat is an input of the core's, with its bytes and its arrival stamp, so the recording holds every exchange. A replay works out every estimate again, the same as it was on the day ([why the network decides on the loop](../decisions/why-does-the-network-decide-on-the-loop.md)). A bug report's recordings from two PCs can be lined up in time through them.

## Why NTP's way

One offset estimated once wouldn't hold. Two PCs' counters part by up to 39 ppm, 3.4s a day, so an estimate made at a session's start would be about 0.28s off two hours later (arithmetic). The estimate has to keep going.

FS Copilot, a shared-cockpit add-on we worked on in a fork before Dual Input, estimated the other pilot's aircraft's offset from one-way packets: each arrival time less the packet's stamp, seeded by the first packet and moved 1% of the way toward each new one. Our fork of it took the smallest such gap seen for its traffic, which left out queuing spikes. But a one-way packet can't tell the offset from the time it spent on the way, since both add up in the one gap, and a first packet that arrived late shifted every later estimate. An exchange that goes both ways measures the round trip, so it can take the trip out. We decided this on 2026-10-11.

## What the bench measured

On the bench, two cores run on one PC and read one counter, so the true offset between them is 0. The bench checks that each core's estimate of the other stays within 1ms of that (`tools/bench/scenarios/network.ts`).

| Run | Each core's estimate of the other |
| --- | --- |
| 2026-10-22, stage 7 of the build | 163µs and −164µs |
| 2026-10-23, stage 7's bench again, every scenario | 82µs and −157µs |
| 2026-10-23, on the crates pinned at 1.3.0 | 53µs and −50µs |

Both cores ran through the bench's local relay, behind its proxy ([how the network is tested](how-is-the-network-tested.md)). The first runs of 2026-10-22 gave −3,866µs and 3,809µs, because the proxy then waited a Windows timer tick, about 15.6ms, on every read, unevenly each way. Its fix brought the estimates down to the figures above.

This shows the exchange works end to end. It doesn't show the error between two real PCs, whose counters differ and whose paths aren't symmetric.

Evidence: `experiments/areas/network/results/2026-10-22-stage-7-bench.txt` and `experiments/areas/network/results/2026-10-23-network-scenarios-on-pinned-crates.txt`.
