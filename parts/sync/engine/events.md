---
title: An event entry fires on the other PCs when it fires on one, and four guards keep one press from applying twice
kind: overview
name: Event entries
also: [token, ignore, double-fire, pulse]
date: 2026-12-17
code: [src/engines/sync-engine/src/events.rs]
---

An event entry tells Dual Input to repeat something that happened in one pilot's cockpit, such as a button press, in the other pilot's cockpit.
Dual Input lets two pilots on two PCs fly one aircraft in Microsoft Flight Simulator 2024, and each aircraft has a profile, a file that lists the controls to sync.
Each control in the profile is an entry, of one of two kinds:

- A **state entry** has a value, such as a battery switch that's on or off. Dual Input sends the value, and the other PC sets its own switch to match.
- An **event entry** has no value to compare, only a moment when it fired. Dual Input sends "this fired", and the other PC carries out the entry's `write`.

This one repeats presses of the autopilot master button:

```yaml
ap_master:
  name: Autopilot master
  on: K('AP_MASTER')      # what to listen for
  write: K('AP_MASTER')   # what to do in the other cockpit
```

[How does an event entry sync?](../../../notes/how-does-an-event-entry-sync.md) follows a press from one cockpit to the other.

## Why a press could apply twice

A value set twice stays the same, but a toggle pressed twice ends up where it started.
Four things could turn one press into two, and each has its own guard:

| What could go wrong | What stops it |
| --- | --- |
| The same message reaches a PC twice, as it can when a lost connection comes back. | Each sender numbers its messages, and the receiver drops a number it has already applied. |
| The sim reports one press twice. | The sync engine, the part of Dual Input that decides what to send and write, [drops the second report](../../../notes/how-is-an-input-event-reported-twice-filtered.md). It only does this for input events, the kind [we measured being reported twice](../../../notes/does-the-sim-report-an-input-event-twice.md). |
| Dual Input repeats a press, the sim reports it, and it goes back to the first pilot as a new press. | Each repeated press leaves a [token](../../../notes/how-does-an-event-entry-sync.md#the-token), which uses up that report. |
| One press sets off a second event that the profile also syncs. | The entry lists the second event under [`ignore`](../../../notes/how-does-ignore-work.md). |

The sync engine checks a report in the table's order: second report, then token, then `ignore`.
Whatever is left counts as the pilot's own press and is sent, apart from [a few cases](../../../notes/how-does-an-event-entry-sync.md#when-a-firing-goes-nowhere), such as a press during preflight.

## What event entries can't do

- **Nothing checks that a press worked.** There's no value to read back, so a press the aircraft ignores goes unnoticed.
- **Catching up doesn't include them.** A pilot who joins late gets the current value of each state entry that Dual Input writes, but not the presses they missed.
- **Two pilots who press one toggle at the same moment cancel each other out**, since each cockpit gets both presses.

So a control whose value can be read is better as a state entry.

The guards are in `src/engines/sync-engine/src/events.rs`, apart from message numbers, which are in `src/platform/cockpit-stream/src/order.rs`.
