---
title: A PC sends an entry's newest value at most 20 times a second, and a receiver keeps up to 2s of the gap between two messages
kind: how it works
about: [sync/cockpit-stream]
date: 2026-10-25
code: [src/platform/cockpit-stream/src/lib.rs, src/platform/cockpit-stream/src/order.rs]
---

**Sending.**
A state entry's change waits up to 50ms in the stream (`HOLD_FOR`), and a newer value for the same entry takes its place.
When the 50ms is up, everything held goes, in the order each entry was first held.
An event or a press goes at once, and everything held goes ahead of it, so a lever's position always arrives before the starter press that followed it.

A change undone within the 50ms never goes out.

Without the hold, a throttle axis that jitters would send every frame: the 58P's six engine levers come to 360 messages a second at 60 fps (arithmetic).

**Receiving.**
Each message says how long it came after its sender's last one.
The receiver waits what's left of that gap since it applied that sender's last message, and never more than 2s (`GAP_CAP`).
A live message has already been spaced by the network, so it waits nothing.
In a replay, messages arrive together, and the gap gives a display's page time to open before the press on it.

A step that needs more than 2s, such as an APU bleed opened a minute after the APU start, replays too early and fails.
That's the price of a replay that doesn't last as long as the cut.

[The 50ms, the 2s, and the 3s and 30s of the driven-entry test](are-syncs-timing-values-right.md) are starting values nobody has tuned.
