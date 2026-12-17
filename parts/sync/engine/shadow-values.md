---
title: A control whose value no variable shows syncs by counting the events that turn it
kind: overview
name: Shadow values
also: [counting entry, counted entry, shadow]
date: 2026-12-17
---

A shadow value is Dual Input's own count of where a cockpit control stands, kept when the aircraft doesn't show the real value anywhere. Dual Input starts from a known value, adds or subtracts each turn of the knob, and keeps the other pilot's knob at the same count.

Most controls don't need one, because their value can be read. A shadow value is the last resort: nothing can check it, so one missed turn leaves it wrong. As of 2026-12-15, no aircraft's live profile, the file that lists what syncs, used one.

## How it works

- [How does a shadow value work?](../../../notes/how-does-a-shadow-value-work.md) Start here. It covers what can be counted, where the count starts, and what can go wrong.
- [What does a pilot see of sync?](../../../notes/what-does-a-pilot-see-of-sync.md) Before a flight, each pilot sets these controls by hand to the value the count starts from.
- [What comes back after something goes down?](../../../notes/what-comes-back-after-something-goes-down.md) The count is lost if Dual Input crashes, and is copied from the pilot flying.

## Where it might be needed

- [How does the Fenix read its knobs?](../../../notes/how-does-the-fenix-read-its-knobs.md) Its knobs move counters that mean nothing by themselves.

## Related

- [Why do changes cross as values?](../../../notes/why-do-changes-cross-as-values.md) The reason a count is kept, rather than repeating each turn.
- [Events](../../../parts/sync/engine/events.md): controls with no value to read or count, only a moment when something happens.
- [What does a profile entry tell the sync engine?](../../../notes/what-does-a-profile-entry-tell-the-sync-engine.md) Where a count is set up.

Shadow values are part of the [sync engine](../../../parts/sync/engine.md), which decides what each PC sends and writes. Its code often says just "shadow", and calls a profile entry that has one a counting or counted entry.
