---
title: How does a core send what matters first?
about: [architecture/network/channels]
date: 2026-12-19
code: [src/engines/transport/src/one_offs.rs, src/engines/transport/src/pacer.rs, src/engines/transport/src/conn.rs]
---

By keeping QUIC's own queue short and choosing what goes into it. One-off packets, which are sent once and never resent, go ahead of stream data in every packet QUIC builds. The transport hands them to QUIC one at a time, highest priority first, keeping only the newest of each kind waiting, so a newer flight sample never waits behind a stale one. Through a relay, it also keeps everything it sends below the relay's cap by holding stream data back, the lowest priority first.

The core is the Dual Input program on each pilot's PC, and the transport is the part of it that runs iroh, the library that carries the connection between two PCs ([how they connect](how-do-the-pilots-pcs-connect.md)). The channels and their priorities are in [what channels carry a session?](what-channels-carry-a-session.md)

## Inside one packet

QUIC fills each packet it sends from what's waiting: first the queued one-off packets, then stream data by each stream's priority, until the packet is full (noq-proto 1.3.0, `populate_packet`; noq is the QUIC library under iroh). The transport sets each stream's priority from its channel as it opens it (`write_stream` in `conn.rs`). So among streams the session channel goes before the cockpit stream, and a profile bundle, at priority 0, goes last.

## The one-off packets

Left to itself, noq keeps one-off packets in one queue, sends the oldest first, and drops the oldest of any channel only when a new one needs the room (noq-proto 1.3.0, `src/connection/datagrams.rs`). Its queue holds 1 MiB by default. Under loss, a traffic batch could push out a flight sample, and a new sample could wait behind hundreds of stale ones.

So the transport does it differently:

- **QUIC's queue holds three packets,** 3,486 bytes, three of 1,162 (`ONE_OFF_QUEUE` in `src/engines/transport/src/lib.rs`).
- **The rest wait in the transport** (`Waiting` in `one_offs.rs`), one set for each connection:
  - a slot for each channel and key, which holds only the newest packet: a newer flight sample, pose, heartbeat, or clock replaces the one waiting, and a traffic batch replaces the one at its place in the poll;
  - for ATC audio, a short queue in order, each frame dropped once its turn to play has passed, 300ms after its stamp.
- **One at a time, the next goes to QUIC** once its queue has room (`send_datagram_wait` in `send_one_offs`, `conn.rs`), so QUIC never has to drop one.

The next is the waiting packet of the highest priority, and of two at one priority, the lower channel number. So they go in this order:

| Order | Channel | Priority |
| --- | --- | --- |
| 1 | The heartbeat | 255 |
| 2 | The flight model | 220 |
| 3 | ATC audio | 180 |
| 4 | Avatars | 150 |
| 5 | Traffic's states | 100 |
| 6 | The cockpit stream's clocks | 10 |

The heartbeat keeps the link up: 5s with nothing heard from the other PC loses it ([when a link is lost](when-does-a-link-count-as-lost-and-how-does-it-come-back.md)). The clocks go last because a late one costs least. A clock only tells the other PC which kept cockpit messages it can drop, so a late one keeps them in memory a moment longer, where every other one-off channel keeps the link up or carries something a pilot sees or hears ([why the clocks have a channel of their own](../decisions/why-does-a-channel-declare-only-its-delivery-and-priority.md)).

The heartbeat's send stamp, 8 bytes of µs on the PC's counter, goes on as the packet goes to QUIC, so the loop's own delay stays out of the time it measures on the path. A heartbeat that then waits for room carries an early stamp, and its longer round trip keeps it out of the clock offset, which uses the shortest of the last 8.

Whether the slots change when packets arrive: through a relay, no; on a direct path far away under loss, yes ([the finding](../findings/do-the-newest-only-slots-change-when-packets-arrive.md)).

## How big a one-off message may be

`ONE_OFF_ROOM` in `src/engines/messages/src/net.rs` gives a one-off message 1,160 bytes: a packet's 1,162, less the 2 that carry its channel's number. A stamped one, which only the heartbeat is, gets 8 fewer. A traffic batch fills itself up to it and starts a new batch at the next place (`src/features/traffic/core/src/host.rs`).

1,162 bytes is what a one-off packet carries at QUIC's starting packet size, not the larger size a path may discover. Two reasons:

- **A relayed packet crosses links that discover their size separately,** the leg from each pilot to the relay, so the size one end found says nothing about the other. Our fork of FS Copilot, another program for flying together, sized its packets to that floor for the same reason.
- **noq drops a queued one-off packet that outgrows a shrunken path, and says nothing** (noq-proto 1.3.0, `drop_oversized`). A packet sized to a discovered path could vanish when the path moves to the relay.

If QUIC still refuses one as too large as it's handed over, the transport drops it and logs a warning.

## Pacing through a relay

Each relay caps how fast one client may send to it, and drops what goes over. So while a connection runs through a relay, the transport keeps everything it sends through that relay, summed over every connection through it, below the cap the session's relay list gives (`Pacer` in `pacer.rs`, one for each relay with a cap):

- **One-off packets go at once,** and what they send is counted, so the stream data behind them waits for it.
- **Stream data waits its turn.** A stream waits until the budget holds its bytes and no stream of a higher priority is waiting. So a replay, a catch-up, or a bundle waits behind the live channels.
- **Long writes go in pieces of 4,096 bytes,** so a replay can't hold back a higher-priority stream that starts waiting halfway through it.
- **Each packet counts 150 bytes more** for QUIC's and the relay's headers, so what reaches the relay stays under its cap. The 150 is an estimate no run has measured.
- **The budget holds at most a tenth of a second** at the cap, so what builds up while nothing is sent goes out in a burst no bigger than that.

The cap is 2 MiB/s, 2,097,152 bytes a second, for our one relay, in Frankfurt (`src/relays/relays.toml`; [why one](../decisions/why-do-we-run-one-relay-in-frankfurt.md)). It's sized for [a crew of 25](../decisions/how-many-pilots-can-a-crew-have.md). The busiest mix we expect, from a pilot flying who shares AI traffic and ATC audio, is 121 one-off packets and 20 cockpit messages a second, and one copy of it goes to each other pilot. To one, the sending core's busiest second through the relay carried 35,102 bytes on the bench. To 24, it carried 839,416, 40% of the cap ([the finding](../findings/does-a-session-work-with-more-than-two-pilots.md)). That mix had no replay or catch-up beside it, which have the rest.

## History

- 2026-12-19: The cap was 256 KiB/s, about 6 times what the busiest mix sends to one other pilot. Sent to six others, the mix's one-off packets left too little of it for cockpit changes.
- 2026-11-20: The order the one-off packets went in ended with traffic, and didn't name the cockpit stream's clocks.
