---
title: The sync engine and the cockpit stream are built
kind: change
about: [sync/engine, sync/cockpit-stream]
date: 2026-10-25
commits: [49349178]
code: [src/engines/sync-engine/, src/platform/cockpit-stream/]
---

The sync engine and the cockpit stream exist, with catch-up and replays, and nothing in the sim yet.

Both were built from the design and tested without the sim: the engine alone, and the stream between bench cores with a test unit in state sync's place.

Five things were settled in the code that the design had left open:

- A feature says when it can give and take a catch-up, since the stream can't see whether a profile is loaded.
- A held message keeps the control value of the moment it was made, not of the moment it goes.
- A message from an old pilot flying is judged by the newest control value the stream or the session knows, since the two can arrive in either order.
- A pulse carries the value it rose to.
- At most 50 messages apply in one input of the core's loop.

**The worst bug its review found**, worth remembering for anything that replaces a write in progress: a stepping write replaced by a put-back or a newer value forgot to tell the stream it was done, and held everything after it for good.
