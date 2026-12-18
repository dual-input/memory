---
title: How late do packets run through the relay on a lossy connection?
about: [architecture/network/relay]
date: 2026-10-22
evidence: measured
seen_on: [iroh 1.3.0, iroh-relay 1.3.0]
---

Later the farther the pilot losing packets is from the relay. At 3% loss on a pilot's link, the slowest packet in a hundred came 53ms late through a relay 22ms away, and 534ms late through one 131ms away, though not one was lost. [Our relay](../../parts/architecture/network/relay.md) carries everything over one TCP connection per pilot, so it loses nothing, and a lost packet holds back everything behind it until TCP sends it again.

A round trip here is the time for a packet to reach the relay from the pilot's PC and an answer to come back. Late means how much longer a packet took than the run's fastest one, which is what a buffer at the receiver would have to absorb to play everything on time.

## Why it happens

iroh's relay carries a pilot's traffic over "an HTTPS connection that upgrades to a WebSocket" on TCP port 443 (documented, [iroh FAQ](https://docs.iroh.computer/about/faq)). TCP delivers bytes in order, so when one packet is lost, TCP holds everything behind it until it has resent that packet across the leg that lost it. The resend takes at least a round trip on that leg, so the farther the pilot is from the relay, the longer the hold.

Before measuring, research expected about 35ms to 70ms of lateness through a relay in the pilot's region and 145ms to 170ms across an ocean, from TCP's rule of marking a packet lost a round trip and a quarter after it was sent ([RFC 8985](https://www.rfc-editor.org/rfc/rfc8985); arithmetic).

## p03, from two friends' home PCs

p03 ran on 2026-10-10 from two friends' wired home PCs, one nearer our droplet in New York and one nearer our droplet in Frankfurt. Each sent session-shaped traffic to a peer on our PC for 150s per run, through iroh's relay and through a plain UDP forwarder at once, while `tc netem` dropped packets on the friend's leg to the relay. "Bursts" dropped everything both ways for 70ms every 8s to 12s, about 0.7% of the time.

The table is the friend's sending direction, the worse of the two in every run with loss:

| Friend | Relay | Loss | iroh p99 late | iroh max late | Flight samples >100ms | Audio frames >60ms | Audio frames >170ms | UDP forwarder lost |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Near New York | New York, 42ms away | none | 5ms | 17ms | 0% | 0% | 0% | 0% |
| | | 1% | 79ms | 555ms | 0.7% | 2.8% | 0.6% | 1.3% |
| | | 3% | 264ms | 405ms | 2.9% | 8.4% | 2.0% | 3.8% |
| | | bursts | 43ms | 144ms | 0.3% | 0.8% | 0% | 0.7% |
| | Frankfurt, 131ms away | none | 8ms | 21ms | 0% | 0% | 0% | 0% |
| | | 1% | 168ms | 444ms | 6.2% | 9.4% | 0.8% | 1.1% |
| | | 3% | 534ms | 1,085ms | 21% | 30% | 5.9% | 3.2% |
| | | bursts | 109ms | 217ms | 1.0% | 1.4% | 0.4% | 0.7% |
| Near Frankfurt | Frankfurt, 22ms away | none | 12ms | 18ms | 0% | 0% | 0% | 0% |
| | | 1% | 52ms | 239ms | 0.1% | 0.4% | 0.07% | 1.2% |
| | | 3% | 53ms | 101ms | 0.03% | 0.4% | 0% | 3.4% |
| | | bursts | 13ms | 103ms | 0.1% | 0.5% | 0% | 0.7% |
| | New York, 97ms away | none | 20ms | 138ms | 0.2% | 0.5% | 0% | 0.07% |
| | | 1% | 188ms | 379ms | 8.6% | 12% | 2.3% | 1.1% |
| | | 3% | 346ms | 583ms | 26% | 34% | 11% | 3.1% |
| | | bursts | 90ms | 199ms | 0.8% | 1.2% | 0.2% | 0.6% |

- **iroh's relay lost nothing; the UDP forwarder lost about what `tc netem` dropped.** The forwarder's p99 lateness stayed within 13ms through the near relay, and reached 81ms through the far one at 3%, where QUIC's congestion control held packets back after each loss.
- **The hold-up grows with the round trip to the relay:** at 3% loss, iroh's p99 was 53ms at 22ms away, 264ms at 42ms, 346ms at 97ms, and 534ms at 131ms.
- **Even with no loss added,** the path through New York lost 0.04% to 0.07% of the friend near Frankfurt's packets on its own, and those losses alone held iroh's packets up to 138ms.
- **The receiving direction stalled less.** There the relay's own Linux TCP does the resending, across its leg to the friend: at 3% through the far relay, a p99 of 281ms against 534ms, and 171ms against 346ms. Loss on the receiving pilot's link would grow with that pilot's round trip instead (inference).
- **In our own run,** with both ends behind our router so the loss hit both legs, iroh's p99 at 1% was 118ms through Frankfurt, 53ms from our PC, and 311ms through New York, against the UDP forwarder's 6ms and 101ms.

### Against what a pilot would notice

- **The aircraft.** The following PC draws the flying aircraft 0.4s in the past, so a sample that comes within 0.4s is still on time. Flight-model samples later than that came to 1.6% for the friend near New York through Frankfurt at 3%, and 0.4% or less in every other friend's run. In our own run, with loss on both legs, they reached 1.1% in one direction and 2.7% in the other through New York at 3%.
- **ATC audio.** A crew member who hears ATC later than 300ms after the controller speaks hears the ATC host's readback, on their voice chat, overtake the call. At 3% loss through a relay 97ms to 131ms from the sender, the slowest 1% of ATC frames came 337ms to 534ms late, past that line, and 6% to 11% came more than 170ms late. Frames later than 120ms came to 17% and 21% in those two runs, and 2.6% or less through the near relay. At 1% loss, the slowest 1% came 168ms to 184ms late.

We accepted this for v1, with an adaptive buffer for ATC audio, so a relayed pilot far from the relay, on a lossy link, will hear some calls past the 300ms line ([why Dual Input connects through iroh](../decisions/why-does-dual-input-connect-through-iroh.md)).

### A busy upload

Each tester also filled its upload while the session ran, with no loss added:

| | Friend near New York | Friend near Frankfurt | Our PC |
| --- | --- | --- | --- |
| Upload, median | 18.8 Mbps | 275 Mbps | 39 Mbps |
| Round trip to the near droplet, before and during | 44.5ms, 44.5ms | 21.2ms, 21.4ms | 54.1ms, 53.9ms |
| Flight model's p99 lateness, before and during | 2.9ms, 4.5ms | 2.8ms, 10.6ms | 4.8ms, 4.8ms |
| Flight-model samples lost during the upload | 0% | 0.08% | 0.84% |

No upload raised the round trip; ours lost 0.84% of the session's packets instead. Whether the friend near Frankfurt filled their uplink, the run can't show, since at 275 Mbps to 786 Mbps the droplet or the path may have been the limit.

## p06: every channel runs equally late

p06 ran 24 runs of 60s on 2026-10-11 between two endpoints on our droplets, everything through iroh's relay, sending all of v1's channels: the flight model, flight controls, avatar poses, ATC audio, and traffic batches as one-off packets, sent once and never resent; cockpit changes on one stream; and a session request each second on another, answered at once. `tc netem` dropped packets both ways on the sender's link. The near relay was Frankfurt's, 22ms away; the far one New York's, 84ms away.

- **Every packet arrived** in every run, on every channel.
- **QUIC never saw a loss.** It counted no lost packet and no congestion event in any run, and its congestion window never fell below its starting 12,000 bytes. The relay's TCP had resent what `tc netem` dropped, so QUIC saw a late packet, never a lost one.
- **So streams and one-off packets share the lateness.** In every run with loss, the cockpit stream's p99 came within 17ms of the flight model's, above it in some runs and below in others, and ATC audio's within 9ms. TCP's single byte stream holds back everything behind a resend, whatever channel it carries.
- **Nothing the sender does with its channels changes when they arrive.** A sender that kept only each channel's newest packet, handing it to QUIC only when QUIC had room, never replaced a packet, since QUIC's queue never held more than 361 bytes.
- **A busy mix, 172 kbps against 97, added no lateness** beyond the spread between runs.
- At 1% loss, the flight model's p99 was 30ms to 32ms through the near relay and 106ms to 108ms through the far one. At 3% through Frankfurt it was 45ms to 47ms, beside p03's 53ms for the friend 22ms from Frankfurt.

On a direct path, QUIC does see its losses, and there the newest-only slots matter; the slots stayed in the transport for that.

## The stage 7 bench

The bench runs two Dual Input cores on one PC, everything through a local relay. A proxy in front of the relay stands in for a lost packet the way iroh's relay turns one into a late one: it holds a read back, and every byte behind it, for a round trip and a quarter, 28ms at a 22ms round trip and 105ms at 84ms (`tools/bench/relay/src/main.rs`, and the loss case in `tools/bench/scenarios/network-loss.ts`). On 2026-10-22, on release builds, with 20s of the busiest mix each:

| Round trip to the relay, held back | p99 of the stream | of the newest-only channel | of the deadline channel |
| --- | --- | --- | --- |
| 22ms, 1% | 40.4ms | 38.9ms | 40.2ms |
| 22ms, 3% | 40.6ms | 42.3ms | 40.6ms |
| 84ms, 1% | 148.2ms | 148.4ms | 140.8ms |
| 84ms, 3% | 150.6ms | 154.4ms | 152.7ms |

- Every probe arrived, and no newest-only probe came after a newer one.
- The stream's p99 came within 7.4ms of the one-off packets', inside the 17ms the case allows, as p06 found.
- The proxy draws its hold once for each read, and a read can carry several of the relay's frames, so in a burst fewer than 1% or 3% of packets were held.
- With one of three cores held back, the other pair's one-off packets came at a p99 of 0.3ms, and the held core's at 154ms, so one pilot's lossy link holds back only that pilot's traffic.

On 2026-10-23, on the crates [pinned at 1.3.0](../decisions/why-are-irohs-versions-pinned-exactly.md), the stream's p99 came within 8.0ms of the one-off packets'.

## What it means for where the relay sits

The hold-up grows with the round trip on the leg that lost the packet, so a relay near a lossy pilot helps that pilot most. With [one relay, in Frankfurt](../decisions/why-do-we-run-one-relay-in-frankfurt.md), a relayed pilot far from Europe on a lossy link is held back longest. With two, which relay a pair runs through would depend on who dialed ([which relay carries a relayed connection](which-relay-carries-a-relayed-connection.md)).

## Evidence

- p03: `experiments/areas/network/p03-home-networks/`, and its results in `experiments/areas/network/results/p03-home-networks-2026-10-10/`: `analysis/digest.txt` and one summary per run in `analysis/`.
- p06: `experiments/areas/network/p06-relay-mix/`, and its results in `experiments/areas/network/results/p06-relay-mix-2026-10-11/`: `analysis.txt`, with every channel's counts and lateness per run, `netem-events.json`, and `raw/`.
- The bench: `experiments/areas/network/results/2026-10-22-stage-7-bench.txt`, run 3, and `experiments/areas/network/results/2026-10-23-network-scenarios-on-pinned-crates.txt`.
