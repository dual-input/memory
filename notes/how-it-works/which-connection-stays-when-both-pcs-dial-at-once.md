---
title: Which connection stays when both PCs dial at once?
about: [architecture/network]
date: 2026-10-23
code: [src/platform/network/src/links.rs]
---

Both PCs keep the same one, because each decides from what it holds itself, by a rule that gives both sides the same answer however the two dials raced. Two connections between one pair happen when both cores redial after a cut, or two dials land at the same moment. Once both have passed their first message, the core keeps one and closes the other.

## The rule

1. **A higher restart count wins.** Each core's restart count goes up when it restarts, and its first message on a connection names it. A first message with a higher count than the existing connection's closes that older connection, since its pilot's core restarted and dropped it.
2. **Of two from the same restart, the one the lower endpoint ID dialed stays.** An endpoint ID is the public half of a core's key, which the other core dials. Both sides hold both IDs, and compare them as numbers.
3. **Of two that one side dialed, the newer stays.** A core dials a member only while it holds no connection to them, so the newer one is the one it's dialing now. The transport numbers connections in the order they open, so the higher number is the newer.

The connection that goes is closed with an application code that says why: one for a restart, another for the other connection staying.

A connection whose first message never comes stays open until it closes. It has no timeout of its own.

## What it was chosen over

- **Settling it by who is PF,** the pilot flying. After a takeover during a cut, each side counts itself PF. Each keeps the other's dial, closes the one the other kept, and redials again.
- **Each side listing the connections it still holds.** Both sides sent their first message before seeing the other's dial, so each could close the other's, and none would be left.

The rule chosen needs nothing a cut puts in doubt. Endpoint IDs are the one thing both sides of a pair always agree on.

## Why two can't both live

In our fork of FS Copilot, an earlier shared-cockpit program, two connections between one pair carried every packet twice. A copy arriving at the same instant pulled the traffic receiver's delay estimate down until the AI aircraft stuttered.

## A move raises `LinkUp` again

When the rule moves the link onto the other connection, the network raises `LinkUp` again, with `again` true. What went out on the closed connection may be lost with it, so the session's keys go out whole once more, and the cockpit stream replays what the other side lacks ([how a replay after a cut link works](how-does-a-replay-after-a-cut-link-work.md)).

On the test bench on 2026-10-22, both cores redialed after a cut, and a dial still running when the link came back connected too. The rule moved both cores onto one connection, raising `LinkUp` up to 3 times on each. A test message sent before a move was lost with the connection it left, and those sent 3s after the link came back all arrived (`experiments/areas/network/results/2026-10-22-stage-7-bench.txt`).

## The case v1 leaves

If a handshake's last packet is lost, a redial's connection can finish first on one side, and the two sides then rank the pair differently. Both close, redial, and link within a redial or two. We leave that for v1.

## In the code

`take` in `src/platform/network/src/links.rs` applies the rule, and the close codes are `RESTARTED` and `OTHER_STAYS` in `src/engines/messages/src/net.rs`. When and how a link redials is in [when a link counts as lost, and how it comes back](when-does-a-link-count-as-lost-and-how-does-it-come-back.md).
