---
title: A PC that may not send a change writes the entry's last synced value back at once, and sends nothing
kind: how it works
about: [sync/engine/who-sends]
date: 2026-11-17
code: [src/engines/sync-engine/src/state.rs]
---

A PC may not send:

- an entry the pilot flying owns, such as an engine lever, unless its pilot is flying
- anything, while its own catch-up runs, which also undoes what the aircraft restores by itself after a load

The **synced value** is the newest one the crew agreed on: this PC's last sent change, the last that arrived, or a catch-up's.

A put-back leaves nothing pending and is never flagged, so a hand that keeps moving a lever is put back for as long as it moves, and nothing is reported.
One that steps isn't started over by the readings it passes.
With no synced value yet, nothing is put back.
An event fired during a catch-up is just not sent.

Before preflight ends, nothing is sent and nothing is put back.

It can't hold a control that the following aircraft's own autopilot moves, such as the trim ([what happens](what-happens-to-the-58ps-autopilot-while-it-follows.md)).

[Why we put back at all](why-is-a-following-pilots-change-put-back.md).
