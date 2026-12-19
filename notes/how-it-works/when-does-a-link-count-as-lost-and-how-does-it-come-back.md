---
title: When does a link count as lost, and how does it come back?
about: [architecture/network]
date: 2026-10-23
code: [src/platform/network/src/links.rs]
---

A link counts as lost after 5 seconds with nothing heard from the other pilot's PC. The core then closes that connection and dials a new one every 2 seconds until one gets through. A link is what one core keeps about its connection to one other member of the crew. The core is the Dual Input program on each pilot's PC, and the network crate inside it keeps one link for each member, by their pilot ID.

## A link's states

| State | When | What the core does |
| --- | --- | --- |
| Up | A connection's first message has passed | Sends and receives on it |
| Lost | 5s with nothing on the connection, or the connection closed for any reason but a leave | Raises `LinkLost`, closes the connection, and dials every 2s |
| Out | 30 minutes lost | Raises `MemberOut`, and stops dialing |

A link starts lost. So a first join takes the same path as a return after a cut: dial every 2s until a connection's first message passes.

A connection that closes with Leave's code or the quit code ends the link at once instead, as [how a core tells a pilot who left from a lost link](how-does-a-core-tell-a-pilot-who-left-from-a-lost-link.md) describes.

## What counts as hearing from a member

Any packet on the link's connection does: stream data and one-off packets alike. iroh's own path keep-alives don't, because iroh sends and answers them itself and the core never sees them. The heartbeat makes sure there's something: each core sends one, a one-off packet, once a second on the connection of every link that's up while a session is open, whatever its sim is doing.

The link keeps the time it last heard from its member. One timer per link fires 5s after that. If something came since, it's set again for 5s after the newest. Otherwise the link is lost.

## Why 5 seconds

When a direct path dies, iroh takes 2s to give up on it and move the connection to the relay, and packets come again at once after that ([how fast the move takes](../findings/how-fast-does-a-connection-move-to-the-relay-when-its-direct-path-dies.md)). 5s sits above that, so the move alone never loses a link. It's a starting value, to tune once recordings hold real outages.

## Why a lost connection is closed, not waited on

A fresh connection carries data sooner than one that lived through the outage. After a total outage, a redialed connection carried data 0.3s to 1.4s after the network came back. One that lived through a 10s outage took 5s to 7s, waiting out QUIC's own backed-off probes ([how soon data flows again after an outage](../findings/how-soon-does-data-flow-again-after-an-outage.md)). So every return takes one path, a new connection, whatever the outage's length.

## Redialing

Both cores redial. Each runs one dial at a time, and starts a new one every 2s in place of the last, since every dial still running when the network returns connects, up to 15 of them within 6.5s in one test. The transport drops the dial it was running to that endpoint when a new one starts.

When two connections do end up open between a pair, [which connection stays when both PCs dial at once](which-connection-stays-when-both-pcs-dial-at-once.md) says which.

## When the link comes back

A new connection's first message carries a header the network checks: Dual Input's version, the message crate's hash, the session's code, and the sender's pilot ID and restart count. A restart count goes up each time a pilot's core restarts. Until the first message has passed, the network applies nothing else from the connection.

Once it passes, the link takes the connection and raises `LinkUp`:

- **`again` is true** when the link was up before under the same restart count, so it's a return after a cut.
- **`again` is false** on a first join, and when the first message carries a higher restart count. That ends the old count's link with no `LinkLost` or `MemberOut`, so a restarted core gets a [catch-up](how-does-a-catch-up-run.md) and no replay ([why a crashed core comes back as a late joiner](../decisions/why-does-a-crashed-core-come-back-as-a-late-joiner.md)). Each side still sends its own cockpit messages that the other hasn't confirmed, since a restarted core may have sent one, its handover of control, before this link came up.

Then each side sends, in order:

1. The session's keys whole, its shared state, including who flies. They ride the first message, and go again on every `LinkUp`, since a key changed while the two first messages crossed reached nobody.
2. Traffic's identities whole, the list of AI aircraft the traffic host shares.
3. A catch-up started again, where one was running.
4. On a return, the cockpit stream's replay of every cockpit change the other side missed ([how a replay after a cut link works](how-does-a-replay-after-a-cut-link-work.md)).

The one-off channels resend nothing, since the newest sample replaces whatever was lost.

## Out after 30 minutes

At 30 minutes without a connection to a member, the network raises `MemberOut` and stops dialing them. The session crate counts that member out, and a core with no member left leaves the session. That pilot types the code again to come back.

## The moments

| Moment | Raised when |
| --- | --- |
| `LinkUp { member, again }` | The link takes a connection whose first message passed: on a first join, a return, or a move onto the other of two connections |
| `LinkLost { member }` | 5s with nothing on the connection, or a close with any code but a leave's |
| `MemberLeft { member }` | The connection closed with Leave's code or the quit code |
| `MemberOut { member }` | 30 minutes without a connection |

## The numbers

On the test bench on 2026-10-22, every outage raised `LinkLost` 4,995ms to 5,001ms in. After a 10s cut, `LinkUp` with `again` came 5.1s to 7.8s after the cut ended, and after cuts of 30s to 120s, 14.8s to 31.9s after. The longer waits fit iroh taking up to 26s to reconnect to its home relay, which that run didn't trace (inference). A core suspended for 60s was back within 0.14s of resuming (`experiments/areas/network/results/2026-10-22-stage-7-bench.txt`).

The 5s, 2s, and 30 minutes are `LOST_AFTER`, `REDIAL_EVERY`, and `OUT_AFTER` at the top of `src/platform/network/src/links.rs`.
