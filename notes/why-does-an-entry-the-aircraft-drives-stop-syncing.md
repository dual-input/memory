---
title: An entry the aircraft changes by itself is caught while flying, not only while writing the profile, since one mistake would fill the stream
kind: decision
about: [sync/engine/readings]
date: 2026-10-13
rests_on: [which-input-events-fire-by-themselves]
code: [src/engines/sync-engine/src/events.rs]
---

The profile extension shows every entry live, so an author can see one move on its own.
One they miss would still send a change at every tick, to every PC, and fill every replay.

So the engine looks for the one thing no pilot does: every PC's own aircraft keeps changing the entry.
It then stops syncing it, and each aircraft drives its own, as it would have anyway.

Event entries are covered as well as state entries, for an `H:` event a gauge fires on a timer (user, 2026-10-13).

An entry that only drifts isn't a mistake, and takes a [tolerance](how-does-a-tolerance-work.md).
