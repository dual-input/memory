---
title: Why are messages between PCs packed with postcard?
about: [architecture/network/channels]
date: 2026-10-11
rests_on: []
---

Because postcard packed v1's messages smallest of the formats we compared, on 8 of 9 sample messages, and has a stable wire format that works through the serde derives the messages already have. Every message between two pilots' cores, the Dual Input program on each PC, is postcard. That covers every [channel](../../parts/architecture/network/channels.md) and each connection's first message.

We decided on 2026-10-11, from an experiment the day before.

## What p02 compared

p02 encoded nine sample messages, one or two for each of v1's channels, and decoded each back to check it. It used six encodings: postcard, MessagePack with and without field names, bitcode through serde and through bitcode's own derive, and wincode. All nine survived every encoding. Sizes in bytes, measured on our development machine on 2026-10-10:

| Message | postcard | MessagePack | MessagePack, field names | bitcode, serde | bitcode, own derive | wincode |
| --- | --- | --- | --- | --- | --- | --- |
| Cockpit change, entry by name, clock by pilot ID | 84 | 96 | 181 | 92 | 90 | 122 |
| Cockpit change, entry by index, clock by member slot | 27 | 37 | 120 | 35 | 35 | 61 |
| Flight-model sample, every field `f64` | 105 | 123 | 219 | 120 | 116 | 112 |
| Flight-model sample, attitude and velocities `f32` | 69 | 87 | 183 | 75 | 75 | 76 |
| Avatar pose, 27 joints and a color | 121 | 157 | 193 | 126 | 126 | 129 |
| Traffic batch, 23 aircraft | 945 | 1,165 | 3,189 | 922 | 922 | 1,013 |
| ATC audio frame, 60 bytes of Opus | 70 | 75 | 96 | 74 | 74 | 84 |
| Join, IDs and hash as bytes | 85 | 106 | 157 | 88 | 87 | 107 |
| Join, IDs and hash as text | 158 | 162 | 213 | 159 | 159 | 203 |

bincode wasn't in the run, since its development has ceased. wincode writes bincode's format, with every integer at its full width.

## Why postcard

- **It was smallest on 8 of the 9.** Weighted by how often each message goes, it comes out about 100 to 500 bytes a second ahead of the next format (arithmetic, on assumed rates).
- **Its format is stable.** postcard has promised a documented, stable wire format since 1.0.0. bitcode lists a stable format across major versions as a non-goal.
- **It works through serde's derives.** The message crate's types already have them. wincode needs derives of its own and has no serde support.

## What it was chosen over

- **bitcode, for traffic alone.** bitcode beat postcard only on the traffic batch, 922 bytes to 945, because its derive groups each field across the 23 aircraft. For traffic alone, that would save 50 to 250 bytes a second, which isn't worth keeping two formats.
- **MessagePack.** Without field names it took 3% to 37% more than postcard, and with them 1.4 to 4.4 times as much. Its traffic batch, 1,165 bytes, is 3 bytes over the 1,162 a one-off packet carries at QUIC's starting packet size, where postcard's 945 fits.
- **wincode.** It took 7% to 126% more than postcard.

**Speed didn't separate them.** No encoding took longer than 6.1µs to encode and decode the traffic batch once, or 3.7µs for any other message. wincode took under 0.3µs for every one. At the 75 messages a second of our home-network test's traffic, even the slowest costs well under 1ms of CPU a second.

## What matters more than the format

- **The packets' headers.** Every packet carries about 58 bytes before any message: QUIC's 30 or so, and IPv4's and UDP's 28. At 75 packets a second, that's about 4.3 KB/s, about ten times any difference between formats.
- **Which fields a message carries.** In postcard, a flight-model sample took 105 bytes in `f64` and 69 with its attitude and velocities in `f32`. A join took 85 bytes with its IDs and hash as bytes, and 158 as text. A cockpit change shrank from 84 bytes to 27 by naming its entry and pilots by number, which Sync turned down ([how big Sync's messages are](../findings/how-big-are-syncs-messages.md)). Those choices belong to the parts that design each message, not to the network.

## Where to check

- The experiment is `experiments/areas/network/p02-formats.mjs`, with its Rust program in `experiments/areas/network/formats/` and its output in `experiments/areas/network/results/p02-formats-2026-10-10-10-16-39.txt`.
- The network crate encodes every channel's message in postcard in `send`, `send_one_off`, and `first`, in `src/platform/network/src/lib.rs`. The message types are in `src/engines/messages/`.
- The backend's requests are JSON, not postcard, since they go to a server, not between cores.
