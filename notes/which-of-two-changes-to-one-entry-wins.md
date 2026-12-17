---
title: Of two changes to a shared entry, the one made after seeing the other wins, and of two made at once, the pilot flying's
kind: how it works
about: [sync/engine/who-sends]
date: 2026-11-19
code: [src/engines/messages/src/sync.rs]
---

Say both pilots flip the battery within the same 50ms.
Each PC has applied its own change when the other's arrives, so without a rule their batteries stay opposite for the rest of the flight.

So each PC keeps a **stamp** with every shared entry's value: the message that set it, the vector clock on that message, and who was flying.
`Stamp::wins` compares two:

1. One was made after its sender saw the other: the later one wins.
2. Neither saw the other: the one from the flying machine wins.
3. Both came from one pilot, whose core restarted in between: the higher restart count wins.
4. Otherwise, the lower pilot ID wins.

Every PC compares the same two stamps by the same rules, so they all keep the same change, whatever order the two arrived in.
Who was flying is who was flying when the change was made, so a handover on the way can't make two PCs judge differently.
The pilot whose change lost sees their control move back.

A change the stream hasn't sent yet has no clock, so it counts as made without seeing the arrival.
If the arrival wins, the unsent change is withdrawn.

An entry the pilot flying owns never needs this, since only one PC sends it.
Two pilots who fire the same toggle event at once flip it twice, since an event has no value to compare.
