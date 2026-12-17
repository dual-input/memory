---
title: A core that crashed comes back as a late joiner, since repairing it in place would take four mechanisms for something that shouldn't happen
kind: decision
about: [sync/catch-up]
date: 2026-11-24
rests_on: []
---

A crash loses everything the engine and the stream held in memory.
Recovering in place needed a journal written before every send, four structures rebuilt, a comparison with the sim, and a wait for the panels.
A late join is a path that has to work anyway.

So a pilot flying whose core crashes loses control, and presses made in those seconds are gone.
A crash is a bug to fix rather than a state to recover from (user, 2026-10-12).

Two things differ from a real late join, because the aircraft didn't reload: it counts as settled at once, and [its shadow values take the flying machine's](a-restarted-core-can-have-wrong-shadow-values.md).

**When nobody else can take control**, the restarted core takes it itself: alone in its session, or when both pilots' cores restarted at once, where the lower pilot ID wins.

## History

- 2026-11-24: A restarted core always passed control on. Alone in its session, it flew for over 3 minutes with nobody holding control (measured on MSFS 2024, 2026-11-24).
- 2026-10-12: The first choice was recovery in place (user, 2026-10-09).
