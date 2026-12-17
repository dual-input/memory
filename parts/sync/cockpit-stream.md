---
title: The cockpit stream carries every cockpit message between the crew's PCs in one order they all agree on
kind: overview
name: Cockpit stream
also: [cockpit channel, vector clock, replay]
date: 2026-12-17
code: [src/platform/cockpit-stream/, src/engines/messages/src/cockpit.rs]
---

State sync's changes and firings, pointer sync's presses, and changes of control are all messages on it.

- [How it keeps order](../../notes/how-does-the-cockpit-stream-keep-order.md): no message applies before what it depends on.
- [How it spaces messages](../../notes/how-are-cockpit-messages-spaced.md): what it holds back, and what it waits.
- [How a replay works](../../notes/how-does-a-replay-after-a-cut-link-work.md)
- [What a change of control drops](../../notes/what-does-a-change-of-control-drop.md)

It also runs [catch-up](catch-up.md)'s exchange, though it knows nothing of what a catch-up carries.

`order.rs` holds the order rules apart from the core, so its tests run three PCs with no network.
`hooks.rs` is what a feature registers and calls.
