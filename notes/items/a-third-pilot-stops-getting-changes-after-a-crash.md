---
title: A third pilot stops getting changes after a crash
about: [sync/cockpit-stream]
date: 2026-12-19
type: bug
status: done
led_to: [2026-12-19-a-crash-no-longer-cuts-off-the-rest-of-the-crew]
code: [src/platform/cockpit-stream/src/lib.rs]
---

In a crew of three or more, when the pilot flying's Dual Input crashes and comes back, some of the others stop getting cockpit changes from that pilot and from whoever took over. Nothing tells them, and by the code, it lasts until they leave the session and join again. A crew of two never meets it. It happened [each time we tried it](../findings/does-a-session-work-with-more-than-two-pilots.md) on the test bench, with three pilots and with five.

A PC that comes back holding control hands it on as soon as its first connection is up. The handover goes out as that PC's first message on the [cockpit stream](../../parts/sync/cockpit-stream.md), to whoever is connected at that moment. The others connect a few milliseconds later and never get it. They [hold back everything that comes after a message they're missing](../how-it-works/how-does-the-cockpit-stream-keep-order.md): the returned pilot's next changes, and the new pilot flying's, since that PC did get it.

`link_up`, in `src/platform/cockpit-stream/src/lib.rs`, sends a pilot what they missed only when a connection that was lost comes back. A restarted PC's connection counts as a new one, so it sends nothing. The message is still kept, since the others haven't said they have it, so sending it there would likely be the fix (unverified).

The bench crashes a PC only in crews of two, so a fix needs a test with three.
