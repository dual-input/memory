---
title: How does a core tell a pilot who left from a lost link?
about: [architecture/network]
date: 2026-10-23
code: [src/platform/network/src/links.rs, src/engines/messages/src/net.rs]
---

By the code the connection closes with. A pilot who leaves closes each connection with a code of ours that only a leave sends, and anything else counts as a lost link that might come back. The core, the Dual Input program on each PC, reads that code when the other side's close arrives.

| Close code | Sent by | The other core |
| --- | --- | --- |
| Leave's code, 1 | Leave session | Raises `MemberLeft`, and stops dialing that member |
| The quit code, 2 | Closing Dual Input any other way, such as from the tray or for an update | The same as a leave |
| 0 | noq, the QUIC library under iroh, when every handle to a connection is dropped, as when a process dies | Counts it as a lost link and redials |
| Any error | QUIC or iroh, such as on a timeout | Counts it as a lost link and redials |

A leave ends the link even if the connection it came on hadn't passed its first message yet, as long as the link holds no connection then: the core finds the member by the connection's endpoint ID instead. A lost link starts the redialing in [when a link counts as lost, and how it comes back](when-does-a-link-count-as-lost-and-how-does-it-come-back.md).

## Why the close itself is the goodbye

noq may drop stream data it hasn't delivered yet once a close arrives. So a goodbye message sent just before the close could be lost, and the other core would see only a lost link. The close's code can't be lost that way.

## Why code 0 can't mean a leave

A process that dies sends no close at all, or at most one with code 0, which noq sends by itself when every handle to the connection drops. A leave has to be something only a deliberate leave sends.

## What happens first

A pilot flying who leaves passes control to the other pilot before the close goes out, as part of the session. The network only sends the close.

## Leaving

When a core leaves, by Leave session or by quitting, the network:

1. closes each connection with Leave's code or the quit code,
2. stops every link and its timers, and the heartbeat,
3. tells [the backend](../../parts/architecture/network/backend.md) the pilot has left, which frees the invite code once the last member has gone,
4. shuts the endpoint.

A core that exits awaits iroh's `Endpoint::close`, which resends the closes until each peer acknowledges them. It waits at most 750ms, the time the core gives its edges as it exits.

## When there's no goodbye

Windows ending the pilot's session, by a shutdown or a logoff, ends the core with no quit. The crew then sees a lost link, and only counts the pilot out after 30 minutes without a connection.

## In the code

The codes are in `codes` in `src/engines/messages/src/net.rs`. `Event::Closed` in `src/platform/network/src/links.rs` reads them, and `leave_session` in `src/platform/network/src/lib.rs` sends them. `shut` in `src/engines/transport/src/lib.rs` awaits the endpoint's close.
