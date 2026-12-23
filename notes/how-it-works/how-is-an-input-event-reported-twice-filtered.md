---
title: How does the sync engine handle an input event the sim reports twice?
about: [sync/engine/events, sim/input-events]
date: 2026-10-05
code: [src/engines/sync-engine/src/events.rs]
---

It keeps the first report and drops the second.
An input event is the sim's name for something a cockpit control does, written `B:` in a profile, and [the sim sometimes reports one press of it twice](../findings/does-the-sim-report-an-input-event-twice.md), a frame apart.
Without this filter, the sync engine, the part of Dual Input that decides what to send to the other pilot, would send two presses.

## The rule

A report is dropped when all of these match a report the engine kept:

- it has the same name;
- it has the same value;
- it came at most 3 frames later;
- it came at most 200ms later.

Both limits count from the report that was kept, so a dropped report doesn't extend them.

**Why 3 frames:** every second report we timed against the sim's frames came exactly one frame after the first, so 3 leaves some room.

**Why also 200ms:** at a low frame rate, 3 frames last long enough to catch a real repeat. The closest real repeat we've seen was a knob dragged back through the same value 261ms later.

## It runs before the other checks

When Dual Input repeats a press in the second cockpit, it leaves [a token](how-does-an-event-entry-sync.md#the-token) that uses up the sim's report of it.
There's only one token, so if the sim reports that press twice, the second report would find none and go back to the first pilot as a new press.
Dropping second reports first prevents that.

## Where it applies

It covers `B:` names in [event entries](../../parts/sync/engine/events.md), and in state entries that keep a value by counting events.
It doesn't cover `K:` events, `H:` events, or pulses.
A state entry that reads an input event's value doesn't need it, since reading the same value again changes nothing.

## Where it falls short

- **Below 5 frames a second**, one frame lasts longer than 200ms, so a second report a frame later counts as a second press. The engine's tests confirm this at 4 frames a second, and nobody has tried it in the sim.
- **A real repeat inside both limits is lost.** For a switch that alternates between two values, that takes two flips within the limits: the flip back has a different value and is kept, but a second flip to the first value is dropped.

In [the Sync log](what-does-a-row-in-the-sync-log-show.md), the profile extension's list of what the engine did, a dropped report shows as `reported twice` on the first report's row.

The filter is `double_fire` in `src/engines/sync-engine/src/events.rs`, and its test is `an_input_event_reported_twice_a_frame_apart_goes_out_once`.
