---
title: Do the newest-only slots change when packets arrive?
about: [architecture/network/channels]
date: 2026-10-23
evidence: measured
seen_on: [iroh 1.3.0, iroh-relay 1.3.0]
---

Through iroh's relay, no. On a direct path far away under loss, yes. Through the relay, QUIC never sees a packet lost, since the relay's TCP resends it, so nothing a sender does with its channels changes when they arrive. On a direct path 85ms away at 3% loss, the slots kept one-off packets within 39ms at p99, where without them they ran 122ms to 321ms late. 23ms away, the two came within 3ms of each other.

The slots are how the transport, the part of Dual Input's core that runs iroh, holds one-off packets back from QUIC. One-off packets are sent once and never resent, such as the aircraft's position and ATC audio. QUIC's own queue for them is kept to three packets. The rest wait in the transport, only the newest of each kind, and go to QUIC highest priority first as its queue has room ([how a core sends](../how-it-works/how-does-a-core-send-what-matters-first.md)). Without them, every packet goes to QUIC as it's made, into a queue of 1 MiB that sends the oldest first.

## Why the two paths differ

A relayed connection crosses the relay over TCP, one byte stream per pilot. When a packet is lost on a pilot's link, TCP resends it, and everything behind it waits, whatever channel it carries. QUIC, inside, sees a late packet, never a lost one, so it never narrows how much it sends at once, and its queue never fills.

On a direct path, QUIC sees each loss itself and narrows its congestion window, the amount it may have in flight. One-off packets then pile up in its queue, and everything behind them waits. The slots keep that pile at three packets. That fits what the direct runs show, though no run logged the queue (inference).

## Through the relay: p06, 2026-10-11

24 runs of 60s between two endpoints on our droplets, with direct addresses turned off, so every packet went through iroh's relay.

- **The setup.** The sending end ran in a network namespace of its own on the Frankfurt droplet, where `tc netem` dropped packets both ways, standing in for a pilot's lossy home link. The receiving end ran beside the relay under test: Frankfurt's, with 11ms added each way for a 22ms round trip, or New York's, 84ms away.
- **The mix.** The flight model, 20 a second at 130 bytes; flight controls, 20 a second at 40 bytes; avatar poses, 20 a second; ATC audio, 50 a second at 70 bytes; traffic batches of 945 bytes; cockpit changes of 84 bytes on one stream; and a 64-byte session request each second on another, answered at once. The busy mix sent 11 traffic batches and 20 cockpit changes a second, 172 kbps of payload; the quiet mix 2.4 and 5, 97 kbps.
- **The two senders.** Sender (a) handed every packet to QUIC as it was made, with iroh's defaults. Sender (b) kept each channel's newest packet in a slot, with a QUIC queue of 3,600 bytes, and handed one over whenever the queue had room.

Lateness is the one-way delay above the run's lowest that way, which a playout buffer would have to absorb. The busy mix, p99, in ms, sender (a) / sender (b):

| Relay | Loss | Flight model, late | Cockpit stream, late | Session round trip |
| --- | --- | --- | --- | --- |
| Frankfurt, 22ms | none | 3 / 3 | 2 / 3 | 26 / 27 |
| | 1% | 31 / 31 | 31 / 31 | 57 / 76 |
| | 3% | 45 / 45 | 45 / 45 | 114 / 128 |
| New York, 84ms | none | 4 / 5 | 4 / 5 | 90 / 92 |
| | 1% | 108 / 107 | 108 / 106 | 337 / 190 |
| | 3% | 169 / 143 | 177 / 156 | 314 / 286 |

- **QUIC saw no loss in any run,** on either end, and its congestion window never fell below its starting 12,000 bytes. Its queue, sampled each second, never held more than 361 bytes.
- **So sender (b) never replaced a packet,** and none waited in a slot longer than 0.2ms at p99. Both senders put the same packets on the wire at the same moments. The gaps between the columns, up to 26ms at p99, are the spread between runs, and a session round trip's p99 is its one slowest exchange of 61, so it spreads further. The quiet mix showed the same.
- **Every channel ran as late as every other.** In every run with loss, the cockpit stream's p99 came within 17ms of the flight model's, and ATC audio's within 9ms. Every packet arrived, on every channel.

## On a direct path: the droplet run, 2026-10-23

`tools/bench/droplet`, a small Linux build of the core's network parts, at commit 16091ce, between our droplets in Frankfurt (fra1) and New York (nyc3), each 1 vCPU and 512 MB on Ubuntu 24.04.

- **The setup.** The dialing end sent p06's busy mix for 60s from a network namespace on the Frankfurt droplet, whose link lost packets each way at the run's rate through `tc netem`. The listening end ran on the same droplet with 11ms added each way, a 23ms round trip, or on the New York droplet, 83ms to 93ms away, about 85ms. The listener's relay only introduced the two ends. Every connection went direct before its mix started and stayed direct to its end.
- **The two builds.** Each case ran once on the transport as it ships, and once with `without-slots.patch`, which hands every one-off packet to QUIC as it comes, with QUIC's default 1 MiB queue: no slots, no priority order, and no deadline, as p06's sender (a). The patch was applied only to the droplet build's own copy, and the transport has no switch for it.

Lateness is above the direction's fastest one-off packet. p99, in ms, with the slots / without:

| Round trip, loss | Flight | Audio | Cockpit stream | Session round trip |
| --- | --- | --- | --- | --- |
| 23ms, 0% | 5.4 / 2.5 | 5.3 / 2.9 | 5.1 / 2.5 | 29.8 / 24.4 |
| 23ms, 1% | 2.9 / 4.7 | 4.5 / 5.0 | 26.1 / 27.1 | 39.5 / 68.9 |
| 23ms, 3% | 6.5 / 4.7 | 6.9 / 5.4 | 32.6 / 32.9 | 122.6 / 95.3 |
| 85ms, 0% | 6.6 / 4.1 | 7.3 / 4.8 | 7.4 / 4.3 | 132.8 / 91.3 |
| 85ms, 1% | 8.1 / 16.0 | 8.3 / 12.3 | 29.4 / 95.5 | 119.8 / 95.0 |
| 85ms, 3% | 38.7 / 180.3 | 34.0 / 221.2 | 108.3 / 183.2 | 292.7 / 887.8 |

The session round trip is the whole trip, not its lateness.

- **23ms away,** the two builds came within 3ms of each other on every one-off part at every rate. Under loss the cockpit stream's p99 rose to 26ms to 33ms either way, about the round trip QUIC takes to resend a lost packet's stream data.
- **85ms away at 3%,** without the slots every part ran late: the flight, controls, avatar, and audio parts 180ms to 221ms at p99, the traffic batches 122ms, the avatar coming back 321ms, the cockpit stream 183ms, and the session's round trip 888ms. With them, the one-off parts stayed within 39ms, the cockpit stream within 108ms, and the round trip within 293ms.
- **85ms away at 1%,** the slots kept the cockpit stream within 29ms, against 96ms without.
- **The slots drop a sample a newer one replaces,** and the report counts that as lost. 23ms away with no loss, 0.3% of the flight, controls, avatar, and batch probes went that way, where QUIC lost no packet and the build without slots lost none. Under netem's loss, each one-off part lost within 1.3 points of the run's rate with either build.
- **A few single probes ran far late** in runs whose p99 stayed low, such as one audio frame 212.7ms late 23ms away with no loss and the slots, against a p99 of 5.3ms. A stall of the droplet's one CPU would give that (unverified).

So the slots stay in the transport.

## How we know

- p06's program is `experiments/areas/network/p06-relay-mix/`, and its results are in `experiments/areas/network/results/p06-relay-mix-2026-10-11/`: `analysis.txt`, with every channel's counts and lateness for each run, and `netem-events.json`.
- The droplet run's results are in `experiments/areas/network/results/2026-10-23-droplet-run/`: `report.txt`, made by `tools/bench/droplet/report.ts` from `raw/`, which holds each run's logs from both ends, and `without-slots.patch`.

## History

- 2026-10-23: Only the relay had been measured, so whether the slots changed anything on a direct path was open.
