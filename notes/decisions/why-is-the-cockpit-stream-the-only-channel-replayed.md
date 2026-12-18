---
title: Why is the cockpit stream the only channel replayed?
about: [architecture/network/channels]
date: 2026-10-17
rests_on: []
---

Because everything else that must arrive is state, and a state's newest value is all a returning PC needs. When the link between two pilots' PCs is cut and comes back, the cockpit stream, the one ordered log of cockpit changes, is replayed. The session channel and traffic's identities instead send the newest value of each key, whole, on every new connection. One-off channels, such as the flight model's samples, resend nothing.

Why the cockpit stream itself is replayed, rather than its values copied across, is [why is a cut link replayed?](why-is-a-cut-link-replayed.md). How the replay runs is [how does a replay after a cut link work?](../how-it-works/how-does-a-replay-after-a-cut-link-work.md)

We decided this on 2026-10-11, in the first channel design, numbered decision 035.

## What a new connection sends

A link always comes back on a new connection, and every return takes the same steps ([when a link counts as lost](../how-it-works/when-does-a-link-count-as-lost-and-how-does-it-come-back.md)):

1. **The session's keys, in the first message.** Each side's first message on the connection carries every session key it holds, such as who is flying, each member's entry, the simulation rate, and pause ([what the first message checks](../how-it-works/what-does-a-connections-first-message-check.md)). Nothing else from the connection is used until it has passed.
2. **Traffic's identities, right after.** The traffic host sends every AI object's identity again, which the receiver merges into what it holds.
3. **The cockpit stream's replay,** of what each side lacks.

Each of the first two is the newest value of each key, so a copy of a value already held changes nothing. The session's keys are each settled by a stamp, which the session's own notes describe.

## What it was chosen over

**Replaying every channel that must arrive, as the cockpit's is.** A replay of the session channel would play back every change made during the cut, in turn. A pause someone set and cleared, or a simulation rate changed and changed back, would be applied again, and a stale one could land after the current one and undo the session's state. Each key's newest value can't do that.

**Streams that depend on each other's order.** The session's state could have gone on a stream of its own, ahead of the replay. But QUIC keeps no order between two streams, so the state could arrive after the replay it should come before. Putting the state in the first message, and holding back the connection's other streams until it passes, keeps the order without asking QUIC for it.

**Holding the one-off channels' messages for a replay.** A flight sample or a pose lost in a cut has already been replaced by the next one, so the newest sample after the cut is all a following PC can use. Holding the old ones would only resend what no one draws.

## A traffic copy that hears nothing

A receiving PC removes a traffic copy that has had no sample for 15s, and keeps its identity, so the host's next sample of that object brings it back (`STALE` in `src/features/traffic/core/src/receive.rs`).

The reason is the cut. If the traffic host's sim removes an object during a cut, the removal goes on the identities stream of a connection that is closing, so it never arrives, and the new connection's set of identities doesn't name the object at all. Its copy would stay frozen in the receiver's sim for the rest of the session. With no sample for 15s, it goes.

The identity is kept because the host sends each object's identity only once, and a sample at least every 5s. If two of those samples were lost in a row, forgetting the identity would take a parked aircraft away for good.

## What it costs

- **A state change made during a cut shows only once the link is back,** and then as its newest value, with nothing of what happened in between.
- **A traffic copy can stay up to 15s after its object has gone** in the host's sim.

## History

- 2026-10-17: A traffic copy with no sample for 15s was removed and its identity forgotten, so only the host's next set of identities could bring it back. The design of traffic's own parts changed that, for the parked aircraft above.
