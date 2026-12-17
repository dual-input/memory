---
title: A change crosses as the entry's new value, and every other cockpit writes that value and reads it back
kind: how it works
about: [sync]
date: 2026-11-23
code: [src/features/state-sync/core/src/lib.rs, src/platform/cockpit-stream/src/lib.rs]
---

Ana switches the battery on, and Ben's switch moves:

```text
Ana's PC                                          Ben's PC

1  the sim: L:BATTERY reads 1
2  sim variables → state sync → Engine::seen
3  no pending value explains it: a local change
4  Out::Send → the stream holds it, 50ms at most
5  the stream numbers it and sends it ─────────►  6  the stream waits until everything the
   CockpitSent → Engine::sent keeps its stamp        message depends on has applied
                                                  7  state sync → Engine::arrived
                                                  8  the conflict rule: Ana's change wins
                                                  9  the entry's write → Out::Act → the sim
                                                  10 1 is pending until a reading equals it
                                                  11 the sim: L:BATTERY reads 1: read back
```

How Ana moved the switch doesn't matter: a click, a key, and a home cockpit all change the same value, and only the value travels ([why](why-do-changes-cross-as-values.md)).

Each step has its own note:

- 3: [telling a pilot's change from our own write](how-does-the-engine-tell-a-pilots-change-from-its-own-write.md)
- 4: [what a PC may not send](what-happens-to-a-change-a-pc-may-not-send.md), and [how messages are spaced](how-are-cockpit-messages-spaced.md)
- 6: [how the stream keeps order](how-does-the-cockpit-stream-keep-order.md)
- 8: [which of two changes wins](which-of-two-changes-to-one-entry-wins.md)
- 9: [what each form of write sends](what-does-each-form-of-write-send.md), and [when it waits](when-does-a-write-wait.md)
- 10 and 11: [how a write is checked](how-is-a-write-checked.md)

An [event entry](how-does-an-event-entry-sync.md) has no value, so it crosses as the event and fires on the other side.

Nothing crosses before preflight ends, or while a pilot is out of the flight.
