---
name: Cockpit stream
also: [cockpit channel, vector clock, replay]
date: 2026-12-17
code: [src/platform/cockpit-stream/, src/engines/messages/src/cockpit.rs]
---

The cockpit stream is the part of Dual Input that carries everything the pilots do in the cockpit between their PCs: switches and knobs, one-time events, and presses on displays. It keeps them in order, so a press on a display never plays before the key that opened the page.

Changes of control travel on the stream too, in order with the rest. It's part of [Sync](../sync.md), which keeps the crew's cockpits the same.

Each message says which earlier messages its sender had already applied, and every other PC applies those first. The stream also keeps what a disconnected pilot missed, and runs the exchange that brings a late joiner up to date.

It doesn't decide what to send or how to move a switch. That's the job of the [sync engine](engine.md). The aircraft's movement and the yoke, rudder, and toe brakes travel separately.

## Order and timing

- [How does the cockpit stream keep order?](../../notes/how-it-works/how-does-the-cockpit-stream-keep-order.md)
- [Why is the vector clock the only record?](../../notes/decisions/why-is-the-vector-clock-the-only-record.md) It's how each PC knows what it has applied.
- [How are cockpit messages spaced?](../../notes/how-it-works/how-are-cockpit-messages-spaced.md)
- [How big are Sync's messages?](../../notes/findings/how-big-are-syncs-messages.md)

## When a connection drops or control passes

- [How does a replay after a cut link work?](../../notes/how-it-works/how-does-a-replay-after-a-cut-link-work.md)
- [Why is a cut link replayed?](../../notes/decisions/why-is-a-cut-link-replayed.md) It brings back what can't be read from the cockpit, such as a display's page.
- [What does a change of control drop?](../../notes/how-it-works/what-does-a-change-of-control-drop.md) What the old pilot flying did that the change of control didn't take into account.
- [What comes back after something goes down?](../../notes/how-it-works/what-comes-back-after-something-goes-down.md)

For late joiners, see [catch-up](catch-up.md). The code is in `src/platform/cockpit-stream`: `order.rs` has the order rules, and its tests run three PCs with no network, while `hooks.rs` is what a feature registers and calls. The messages are in `src/engines/messages/src/cockpit.rs`.
