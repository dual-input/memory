---
title: "A PC's vector clock is its one record of what applied, and a message counts only once it's written, fired, or played"
kind: decision
about: [sync/cockpit-stream]
date: 2026-10-17
rests_on: []
code: [src/engines/messages/src/cockpit.rs, src/platform/cockpit-stream/src/lib.rs]
---

One value answers three questions: is this a copy, what can the sender forget, and what does a catch-up's state already hold.
A separate count of applied messages was tried on paper, and let a late joiner's queued messages apply a second time on top of their catch-up.

**Applied, not received.**
FS Copilot's acknowledgment meant "received by the app", and its restarted app dropped a press it had no panel for yet (measured on MSFS 2024, 2026-09-17, in our FS Copilot fork).
A press counts once its panel is done with it, so the next event can't land before the click.

**Skipped counts too**, or one dropped message would block everything after it.

**Counters are named in full**, by pilot ID and restart count, rather than by a place in the member list.
A sample message takes 84 bytes instead of 27, up to 1.1 KB a second more at 20 changes a second, and in return its encoding depends on nothing the receiver has to have first.
