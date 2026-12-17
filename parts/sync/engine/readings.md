---
title: For each reading, the sync engine tells a pilot's own change from a write of ours coming back
kind: overview
name: Readings
also: [echo, read back, pending]
date: 2026-12-17
---

A reading is the value a cockpit control has right now, as the simulator reports it to Dual Input. For each new reading, the [sync engine](../../../parts/sync/engine.md), the part of Dual Input that decides what to send, works out whether the pilot moved the control or whether one of Dual Input's own writes has just landed.

Getting this right keeps the cockpits together. A pilot's change has to reach the crew. A write made for a crew member must not be sent back to them as if it were new.

## How it works

- [How does the engine tell a pilot's change from its own write?](../../../notes/how-does-the-engine-tell-a-pilots-change-from-its-own-write.md) Start here.
- [How does a tolerance work?](../../../notes/how-does-a-tolerance-work.md) It keeps a slowly drifting value from sending a change at every reading.
- [When does an entry stop syncing?](../../../notes/when-does-an-entry-stop-syncing.md)

## Why it works that way

- [Why does a reading on a write function's way wait?](../../../notes/why-does-a-reading-on-a-write-functions-way-wait.md) It's probably a step of Dual Input's own write.
- [Why does an entry the aircraft drives stop syncing?](../../../notes/why-does-an-entry-the-aircraft-drives-stop-syncing.md) It would send changes no pilot made.

## What was measured

- [What happens when a write takes two presses?](../../../notes/what-happens-when-a-write-takes-two-presses.md) On the Cessna 172's clock, the value in between was sent as the pilot's change.

Related: [how a write is checked](../../../notes/how-is-a-write-checked.md), and [events](../../../parts/sync/engine/events.md), which have no value to read.
